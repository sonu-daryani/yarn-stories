"use server";

import { revalidatePath } from "next/cache";
import { audit } from "@/server/audit";
import { requirePermission } from "@/server/dal";
import { exec, q } from "@/server/db";
import { createInvite, INVITE_HOURS } from "@/server/invites";
import { inviteMessage, mailConfigured, sendEmail } from "@/server/mailer";
import { INVITABLE_ROLES } from "@/server/permissions";
import { requestMeta } from "@/server/request";
import { revokeAllSessions } from "@/server/session";
import { consumeTotp } from "@/server/stepup";

export type TeamState = { error?: string; ok?: string; link?: string };

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

// Sensitive changes ask for a fresh authenticator code, even inside a valid session.
async function stepUp(adminId: string, form: FormData): Promise<boolean> {
  return consumeTotp(adminId, String(form.get("code") ?? ""));
}

export async function inviteAction(_: TeamState, form: FormData): Promise<TeamState> {
  const me = await requirePermission("team.manage");
  const { ip } = await requestMeta();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const role = String(form.get("role") ?? "");
  if (!EMAIL.test(email) || email.length > 254) return { error: "Enter a valid email address." };
  if (!(INVITABLE_ROLES as readonly string[]).includes(role)) return { error: "Choose a role." };
  if (!(await stepUp(me.adminId, form))) {
    await audit({ action: "stepup.failed", actorId: me.adminId, ip, diff: { for: "invite" } });
    return { error: "The authenticator code is not valid." };
  }
  const [existing] = await q("select 1 from admin_users where email = $1", [email]);
  if (existing) return { error: "That person already has an account." };

  return deliverInvite(me, email, role, ip, "admin.invited");
}

// Creates a fresh link (an older unused one stops working) and emails it.
async function deliverInvite(me: { adminId: string; name: string }, email: string, role: string, ip: string | null, action: string): Promise<TeamState> {
  const link = await createInvite(email, role, me.adminId);
  await audit({ action, actorId: me.adminId, targetType: "admin_invite", ip, diff: { email, role } });
  revalidatePath("/portal/team");
  const emailed = await sendEmail(inviteMessage({ email, role, link, hours: INVITE_HOURS, invitedBy: me.name }));
  // The link is shown only when the email could not go out, so the inviter can pass it on by hand.
  if (emailed) return { ok: `Invite emailed to ${email}. The link works once and expires in ${INVITE_HOURS} hours.` };
  const why = mailConfigured() ? "the mail service refused it, see the server log" : "RESEND_API_KEY is not set for this app";
  return { ok: `Invite created for ${email}, but the email was not sent (${why}). Send them this link. It works once and expires in ${INVITE_HOURS} hours.`, link };
}

export async function resendInviteAction(_: TeamState, form: FormData): Promise<TeamState> {
  const me = await requirePermission("team.manage");
  const { ip } = await requestMeta();
  if (!(await stepUp(me.adminId, form))) {
    await audit({ action: "stepup.failed", actorId: me.adminId, ip, diff: { for: "invite_resend" } });
    return { error: "The authenticator code is not valid." };
  }
  const [invite] = await q<{ email: string; role: string }>(
    "select email, role::text from admin_invites where id = $1 and used_at is null",
    [String(form.get("id") ?? "")],
  );
  if (!invite) return { error: "That invite was already used or no longer exists." };
  const [existing] = await q("select 1 from admin_users where email = $1", [invite.email]);
  if (existing) return { error: "That person already has an account." };
  return deliverInvite(me, invite.email, invite.role, ip, "admin.invite_resent");
}

export async function setActiveAction(_: TeamState, form: FormData): Promise<TeamState> {
  const me = await requirePermission("team.manage");
  const { ip } = await requestMeta();
  const targetId = String(form.get("id") ?? "");
  const active = form.get("active") === "1";
  if (targetId === me.adminId) return { error: "You cannot change your own access." };
  if (!(await stepUp(me.adminId, form))) {
    await audit({ action: "stepup.failed", actorId: me.adminId, ip, diff: { for: "set_active" } });
    return { error: "The authenticator code is not valid." };
  }
  const changed = await exec("update admin_users set is_active = $2, updated_at = now() where id = $1 and role <> 'OWNER'", [targetId, active]);
  if (changed !== 1) return { error: "That account cannot be changed here." };
  if (!active) await revokeAllSessions(targetId);
  await audit({ action: active ? "admin.reactivated" : "admin.deactivated", actorId: me.adminId, targetType: "admin_user", targetId, ip });
  revalidatePath("/portal/team");
  return { ok: active ? "Account re-enabled." : "Account disabled and signed out everywhere." };
}
