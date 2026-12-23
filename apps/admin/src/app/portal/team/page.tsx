import type { Metadata } from "next";
import { requirePermission } from "@/server/dal";
import { q } from "@/server/db";
import { formatDate } from "@/server/format";
import { ActiveForm, InviteForm, ResendForm } from "./TeamForms";

export const metadata: Metadata = { title: "Team" };

export default async function Team() {
  const me = await requirePermission("team.manage");
  const admins = await q<{ id: string; email: string; name: string; role: string; is_active: boolean; created_at: Date; last_seen: Date | null }>(
    `select a.id, a.email, a.name, a.role::text, a.is_active, a.created_at,
            (select max(last_seen_at) from admin_sessions s where s.admin_id = a.id) as last_seen
       from admin_users a order by a.created_at`);
  // The latest unused invite per address, including expired ones, so they can be sent again.
  const invites = await q<{ id: string; email: string; role: string; expires_at: Date; expired: boolean }>(
    `select id, email, role::text, expires_at, expires_at < now() as expired from (
       select distinct on (email) id, email, role, expires_at, created_at
         from admin_invites i
        where used_at is null and not exists (select 1 from admin_users a where a.email = i.email)
        order by email, created_at desc) latest
      order by created_at desc`);

  return (
    <>
      <div className="page-title"><h1>Team</h1><p>Everyone who can sign in to this portal. Changes ask for a fresh authenticator code.</p></div>
      <div className="stack">
        <section className="panel"><div className="panel-heading"><div><h2>Invite someone</h2></div></div><InviteForm /></section>
        <section className="panel">
          <div className="panel-heading"><div><h2>Accounts</h2></div></div>
          <div className="table-scroll"><table>
            <thead><tr><th>PERSON</th><th>ROLE</th><th>LAST SEEN</th><th>STATUS</th><th></th></tr></thead>
            <tbody>
              {admins.map((a) => (
                <tr key={a.id}>
                  <td><b>{a.name}</b><small>{a.email}</small></td>
                  <td>{a.role === "OWNER" ? "Owner (superadmin)" : a.role.toLowerCase()}</td>
                  <td>{formatDate(a.last_seen)}</td>
                  <td>{a.is_active ? "Active" : "Disabled"}</td>
                  <td>{a.role !== "OWNER" && a.id !== me.adminId && <ActiveForm id={a.id} active={a.is_active} />}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </section>
        {invites.length > 0 && (
          <section className="panel">
            <div className="panel-heading"><div><h2>Waiting to join</h2><p>Resend emails a new link and cancels the old one. It asks for your authenticator code.</p></div></div>
            <div className="table-scroll"><table><thead><tr><th>EMAIL</th><th>ROLE</th><th>EXPIRES</th><th></th></tr></thead><tbody>
              {invites.map((i) => <tr key={i.id}><td>{i.email}</td><td>{i.role.toLowerCase()}</td><td>{i.expired ? "Expired" : formatDate(i.expires_at)}</td><td><ResendForm id={i.id} /></td></tr>)}
            </tbody></table></div>
          </section>
        )}
      </div>
    </>
  );
}
