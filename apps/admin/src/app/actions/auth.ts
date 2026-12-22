"use server";

import { redirect } from "next/navigation";
import { audit } from "@/server/audit";
import { config } from "@/server/config";
import { hashRecoveryCode } from "@/server/recovery";
import { dummyVerify, verifyPassword } from "@/server/password";
import { clearPending, readPending, setPending } from "@/server/pending";
import { clearFailures, recordFailure, tooManyAttempts } from "@/server/lockout";
import { requestMeta } from "@/server/request";
import { endCurrentSession, currentSession, startSession } from "@/server/session";
import { consumeTotp } from "@/server/stepup";
import { exec, q } from "@/server/db";

export type FormState = { error?: string; email?: string };

const BAD_LOGIN = "Email or password is incorrect.";
const BAD_CODE = "That code is not valid.";
const CLOSED = "The portal is not configured yet.";

type LoginRow = {
  id: string;
  password_hash: string;
  is_active: boolean;
  locked: boolean;
  mfa_enabled_at: Date | null;
};

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  if (!config()) return { error: CLOSED };
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  const password = String(form.get("password") ?? "").slice(0, 256);
  const { ip } = await requestMeta();
  // React clears uncontrolled fields after an action, so the email is sent back to refill it.
  const fail = (error: string): FormState => ({ error, email });
  if (!email || !password) return fail(BAD_LOGIN);

  if (await tooManyAttempts(ip)) {
    await audit({ action: "login.rate_limited", ip });
    return fail("Too many attempts. Try again in a few minutes.");
  }

  const [admin] = await q<LoginRow>(
    "select id, password_hash, is_active, (locked_until is not null and locked_until > now()) as locked, mfa_enabled_at from admin_users where email = $1",
    [email],
  );

  // Unknown, disabled and locked accounts all get the same answer and the same cost.
  if (!admin || !admin.is_active || admin.locked) {
    await dummyVerify(password);
    await audit({
      action: admin?.locked ? "login.blocked" : "login.failed",
      actorId: admin?.id,
      ip,
      diff: { reason: !admin ? "unknown_account" : admin.locked ? "locked" : "disabled" },
    });
    return fail(BAD_LOGIN);
  }

  if (!(await verifyPassword(admin.password_hash, password))) {
    await recordFailure(admin.id);
    await audit({ action: "login.failed", actorId: admin.id, ip, diff: { reason: "password" } });
    return fail(BAD_LOGIN);
  }

  if (!admin.mfa_enabled_at) {
    await audit({ action: "login.failed", actorId: admin.id, ip, diff: { reason: "no_mfa" } });
    return fail("This account has no authenticator set up. Ask the owner for a new invite.");
  }

  await setPending(admin.id);
  await audit({ action: "login.password_ok", actorId: admin.id, ip });
  redirect("/login/mfa");
}

type MfaAdmin = { id: string; is_active: boolean; locked: boolean };

export async function mfaAction(_: FormState, form: FormData): Promise<FormState> {
  const cfg = config();
  if (!cfg) return { error: CLOSED };
  const adminId = await readPending();
  if (!adminId) redirect("/login");

  const { ip, ua } = await requestMeta();
  const useRecovery = form.get("mode") === "recovery";
  const code = String(form.get("code") ?? "").trim().slice(0, 40);

  if (await tooManyAttempts(ip)) return { error: "Too many attempts. Try again in a few minutes." };

  const [admin] = await q<MfaAdmin>(
    "select id, is_active, (locked_until is not null and locked_until > now()) as locked from admin_users where id = $1",
    [adminId],
  );
  if (!admin || !admin.is_active || admin.locked) {
    await clearPending();
    redirect("/login");
  }

  let ok = false;
  if (useRecovery) {
    ok = (await exec(
      "update admin_recovery_codes set used_at = now() where admin_id = $1 and code_hash = $2 and used_at is null",
      [admin.id, hashRecoveryCode(cfg.sessionSecret, code)],
    )) === 1;
    if (ok) await audit({ action: "mfa.recovery_used", actorId: admin.id, ip });
  } else {
    ok = await consumeTotp(admin.id, code);
  }

  if (!ok) {
    await recordFailure(admin.id);
    await audit({ action: "mfa.failed", actorId: admin.id, ip, diff: { method: useRecovery ? "recovery" : "totp" } });
    return { error: BAD_CODE };
  }

  await clearPending();
  await clearFailures(admin.id);
  await startSession(admin.id, ip, ua);
  await audit({ action: "login.success", actorId: admin.id, ip, diff: { method: useRecovery ? "recovery" : "totp" } });
  redirect("/portal");
}

export async function logoutAction(): Promise<void> {
  const session = await currentSession();
  const { ip } = await requestMeta();
  await endCurrentSession();
  if (session) await audit({ action: "logout", actorId: session.adminId, ip });
  redirect("/login");
}
