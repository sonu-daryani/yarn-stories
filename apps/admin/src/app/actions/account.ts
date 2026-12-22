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
