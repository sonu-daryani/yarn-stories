import type { Metadata } from "next";
import { signOutOthersAction } from "@/app/actions/account";
import { requireAdmin } from "@/server/dal";
import { q } from "@/server/db";
import { formatDate } from "@/server/format";
import { PasswordForm, ProfileForm } from "./AccountForms";

export const metadata: Metadata = { title: "My account" };

export default async function Account() {
  const me = await requireAdmin();
  const sessions = await q<{ id: string; ip: string | null; user_agent: string | null; created_at: Date; last_seen_at: Date }>(
    `select id, ip, user_agent, created_at, last_seen_at from admin_sessions
      where admin_id = $1 and revoked_at is null and expires_at > now() order by last_seen_at desc`, [me.adminId]);
  const [codes] = await q<{ left: string }>("select count(*) as \"left\" from admin_recovery_codes where admin_id = $1 and used_at is null", [me.adminId]);

  return (
    <>
      <div className="page-title"><h1>My account</h1><p>{me.name} · {me.email}</p></div>
      <div className="stack">
        <section className="panel"><div className="panel-heading"><div><h2>Profile</h2><p>Role: {me.role === "OWNER" ? "Owner (superadmin)" : me.role.toLowerCase()}</p></div></div><ProfileForm name={me.name} email={me.email} /></section>
        <section className="panel">
          <div className="panel-heading"><div><h2>Sign-in security</h2><p>Authenticator app is on. {codes?.left ?? 0} unused recovery codes left.</p></div></div>
        </section>
        <section className="panel">
          <div className="panel-heading"><div><h2>Active sessions</h2><p>Sessions end after 30 minutes idle or 12 hours.</p></div>
            <form action={signOutOthersAction}><button className="small-button danger">Sign out other sessions</button></form></div>
          <div className="table-scroll"><table><thead><tr><th>DEVICE</th><th>FROM</th><th>STARTED</th><th>LAST ACTIVE</th></tr></thead><tbody>
            {sessions.map((s) => <tr key={s.id}><td>{(s.user_agent ?? "Unknown").slice(0, 70)}{s.id === me.sessionId ? " (this one)" : ""}</td><td className="mono">{s.ip ?? "—"}</td><td>{formatDate(s.created_at)}</td><td>{formatDate(s.last_seen_at)}</td></tr>)}
          </tbody></table></div>
        </section>
        <section className="panel"><div className="panel-heading"><div><h2>Change password</h2></div></div><PasswordForm /></section>
      </div>
    </>
  );
}
