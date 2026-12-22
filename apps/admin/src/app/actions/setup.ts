"use server";

import { randomUUID } from "node:crypto";
import QRCode from "qrcode";
import { cookies } from "next/headers";
import { audit } from "@/server/audit";
import { config } from "@/server/config";
import { open, seal } from "@/server/crypto";
import { SETUP_COOKIE } from "@/server/cookie-names";
import { tx } from "@/server/db";
import { findInvite } from "@/server/invites";
import { hashPassword, isPwned, passwordProblems } from "@/server/password";
import { generateRecoveryCodes, hashRecoveryCode } from "@/server/recovery";
import { requestMeta } from "@/server/request";
import { startSession } from "@/server/session";
import { tooManyAttempts } from "@/server/lockout";
import { newTotpSecret, totpUri, verifyTotp } from "@/server/totp";

export type SetupState = {
  error?: string;
  step?: "authenticator" | "codes";
  qr?: string;
  secret?: string;
  codes?: string[];
};

type Draft = { inviteId: string; name: string; hash: string; secret: string };

const DRAFT_MINUTES = 20;
const INVALID = "This invite link is not valid any more. Ask the owner for a new one.";

async function saveDraft(draft: Draft) {
  const cfg = config()!;
  (await cookies()).set(SETUP_COOKIE, seal(cfg.mfaKey, JSON.stringify(draft), `setup:${draft.inviteId}`), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: DRAFT_MINUTES * 60,
  });
}

async function loadDraft(inviteId: string): Promise<Draft | null> {
  const cfg = config();
  const raw = (await cookies()).get(SETUP_COOKIE)?.value;
  if (!cfg || !raw) return null;
  const json = open(cfg.mfaKey, raw, `setup:${inviteId}`);
  if (!json) return null;
  try {
    return JSON.parse(json) as Draft;
  } catch {
    return null;
  }
}

// Step 1: name and password. Nothing is written to the database yet.
export async function setupPasswordAction(_: SetupState, form: FormData): Promise<SetupState> {
  if (!config()) return { error: "The portal is not configured yet." };
  const { ip } = await requestMeta();
  if (await tooManyAttempts(ip)) return { error: "Too many attempts. Try again in a few minutes." };

  const invite = await findInvite(String(form.get("token") ?? ""));
  if (!invite) return { error: INVALID };

  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (name.length < 2) return { error: "Enter your name." };
  if (password !== confirm) return { error: "The two passwords do not match." };
  const problems = passwordProblems(password, invite.email);
  if (problems.length) return { error: problems[0] };
  if (await isPwned(password)) return { error: "That password has appeared in a known data breach. Choose another one." };

  const secret = newTotpSecret();
  await saveDraft({ inviteId: invite.id, name, hash: await hashPassword(password), secret });
  return { step: "authenticator", secret, qr: await QRCode.toDataURL(totpUri(secret, invite.email), { margin: 1, width: 360 }) };
}

// Step 2: prove the authenticator works, then create the account in one transaction.
export async function setupVerifyAction(prev: SetupState, form: FormData): Promise<SetupState> {
  const cfg = config();
  if (!cfg) return { error: "The portal is not configured yet." };
  const { ip, ua } = await requestMeta();
  if (await tooManyAttempts(ip)) return { ...prev, error: "Too many attempts. Try again in a few minutes." };

  const invite = await findInvite(String(form.get("token") ?? ""));
  if (!invite) return { error: INVALID };
  const draft = await loadDraft(invite.id);
  if (!draft) return { error: "Your setup timed out. Reload this page and start again." };

  const result = verifyTotp(draft.secret, String(form.get("code") ?? ""), null);
  if (!result.ok) {
    await audit({ action: "setup.mfa_failed", ip, diff: { invite: invite.id } });
    return { ...prev, step: "authenticator", error: "That code is not valid. Check the time on your phone and try again." };
  }

  const adminId = randomUUID();
  const codes = generateRecoveryCodes();
  const created = await tx(async (c) => {
    // Claiming the invite first means a double submit creates one account, not two.
    const claimed = await c.query("update admin_invites set used_at = now() where id = $1 and used_at is null and expires_at > now()", [invite.id]);
    if (claimed.rowCount !== 1) return false;
    await c.query(
      `insert into admin_users (id, email, name, password_hash, role, mfa_secret_enc, mfa_enabled_at, last_totp_step, updated_at)
       values ($1, $2, $3, $4, $5::"AdminRole", $6, now(), $7, now())`,
      [adminId, invite.email, draft.name, draft.hash, invite.role, seal(cfg.mfaKey, draft.secret, `mfa:${adminId}`), result.step],
    );
    for (const code of codes) {
      await c.query("insert into admin_recovery_codes (id, admin_id, code_hash) values ($1, $2, $3)", [randomUUID(), adminId, hashRecoveryCode(cfg.sessionSecret, code)]);
    }
    return true;
  });
  if (!created) return { error: INVALID };

  (await cookies()).delete(SETUP_COOKIE);
  await startSession(adminId, ip, ua);
  await audit({ action: "admin.created", actorId: adminId, targetType: "admin_user", targetId: adminId, ip, diff: { role: invite.role } });
  return { step: "codes", codes };
}
