import type { Metadata } from "next";
import { requirePermission } from "@/server/dal";
import { q } from "@/server/db";
import { formatDate } from "@/server/format";
import { ActiveForm, InviteForm } from "./TeamForms";

export const metadata: Metadata = { title: "Team" };

export default async function Team() {
  const me = await requirePermission("team.manage");
  const admins = await q<{ id: string; email: string; name: string; role: string; is_active: boolean; created_at: Date; last_seen: Date | null }>(
    `select a.id, a.email, a.name, a.role::text, a.is_active, a.created_at,
            (select max(last_seen_at) from admin_sessions s where s.admin_id = a.id) as last_seen
       from admin_users a order by a.created_at`);
  const invites = await q<{ id: string; email: string; role: string; expires_at: Date }>(
    "select id, email, role::text, expires_at from admin_invites where used_at is null and expires_at > now() order by created_at desc");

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
            <div className="panel-heading"><div><h2>Waiting to join</h2><p>The link is shown once, when you create the invite. Create a new invite to replace one.</p></div></div>
            <div className="table-scroll"><table><thead><tr><th>EMAIL</th><th>ROLE</th><th>EXPIRES</th></tr></thead><tbody>
              {invites.map((i) => <tr key={i.id}><td>{i.email}</td><td>{i.role.toLowerCase()}</td><td>{formatDate(i.expires_at)}</td></tr>)}
            </tbody></table></div>
          </section>
        )}
      </div>
    </>
  );
}
