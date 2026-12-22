"use server";

import { audit } from "@/server/audit";
import { requireAdmin } from "@/server/dal";
import { exec, q } from "@/server/db";
import { hashPassword, isPwned, passwordProblems, verifyPassword } from "@/server/password";
import { requestMeta } from "@/server/request";
import { revokeAllSessions } from "@/server/session";
import { consumeTotp } from "@/server/stepup";
import { revalidatePath } from "next/cache";

export type AccountState = { error?: string; ok?: string };

export async function changePasswordAction(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireAdmin();
  const { ip } = await requestMeta();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (next !== String(form.get("confirm") ?? "")) return { error: "The two new passwords do not match." };

  const [row] = await q<{ password_hash: string }>("select password_hash from admin_users where id = $1", [me.adminId]);
  if (!row || !(await verifyPassword(row.password_hash, current))) {
    await audit({ action: "password.change_failed", actorId: me.adminId, ip });
    return { error: "Your current password is not right." };
  }
  if (!(await consumeTotp(me.adminId, String(form.get("code") ?? "")))) return { error: "The authenticator code is not valid." };
  const problems = passwordProblems(next, me.email);
  if (problems.length) return { error: problems[0] };
  if (await isPwned(next)) return { error: "That password has appeared in a known data breach. Choose another one." };

  await exec("update admin_users set password_hash = $2, password_changed_at = now(), updated_at = now() where id = $1", [me.adminId, await hashPassword(next)]);
  await revokeAllSessions(me.adminId, me.sessionId);
  await audit({ action: "password.changed", actorId: me.adminId, ip });
  return { ok: "Password changed. Your other sessions were signed out." };
}

export async function signOutOthersAction(): Promise<void> {
  const me = await requireAdmin();
  const { ip } = await requestMeta();
  await revokeAllSessions(me.adminId, me.sessionId);
  await audit({ action: "sessions.revoked_others", actorId: me.adminId, ip });
  revalidatePath("/portal/account");
}

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

export async function updateProfileAction(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireAdmin();
  const { ip } = await requestMeta();
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (name.length < 2) return { error: "Enter your name." };
  if (!EMAIL.test(email) || email.length > 254) return { error: "Enter a valid email address." };

  const emailChanged = email !== me.email;
  if (emailChanged) {
    // The email is the sign-in name, so changing it needs the password and a fresh code.
    const [row] = await q<{ password_hash: string }>("select password_hash from admin_users where id = $1", [me.adminId]);
    if (!row || !(await verifyPassword(row.password_hash, String(form.get("current") ?? "")))) {
      await audit({ action: "profile.email_change_failed", actorId: me.adminId, ip });
      return { error: "Your current password is not right." };
    }
    if (!(await consumeTotp(me.adminId, String(form.get("code") ?? "")))) return { error: "The authenticator code is not valid." };
    const [taken] = await q("select 1 from admin_users where email = $1 and id <> $2", [email, me.adminId]);
    if (taken) return { error: "That email is already used by another account." };
  }

  await exec("update admin_users set name = $2, email = $3, updated_at = now() where id = $1", [me.adminId, name, email]);
  if (emailChanged) await revokeAllSessions(me.adminId, me.sessionId);
  await audit({ action: "profile.updated", actorId: me.adminId, ip, diff: { name_changed: name !== me.name, email_changed: emailChanged } });
  revalidatePath("/portal", "layout");
  return { ok: emailChanged ? "Profile saved. Your other sessions were signed out." : "Profile saved." };
}
