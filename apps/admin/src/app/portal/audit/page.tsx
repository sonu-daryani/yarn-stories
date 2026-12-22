import type { Metadata } from "next";
import { requirePermission } from "@/server/dal";
import { q } from "@/server/db";
import { formatDate } from "@/server/format";

export const metadata: Metadata = { title: "Activity log" };

export default async function Audit() {
  await requirePermission("audit.read");
  const rows = await q<{ id: string; created_at: Date; action: string; actor: string | null; ip: string | null; diff: unknown }>(
    `select l.id, l.created_at, l.action, a.email as actor, l.ip, l.diff
       from audit_log l left join admin_users a on a.id = l.actor_id
      order by l.created_at desc limit 200`);
  return (
    <>
      <div className="page-title"><h1>Activity log</h1><p>Sign-ins, failures and admin changes. Entries cannot be edited or deleted.</p></div>
      <section className="panel"><div className="table-scroll"><table>
        <thead><tr><th>WHEN</th><th>EVENT</th><th>WHO</th><th>FROM</th><th>DETAIL</th></tr></thead>
        <tbody>
          {rows.map((r) => <tr key={r.id}><td>{formatDate(r.created_at)}</td><td className="mono">{r.action}</td><td>{r.actor ?? "—"}</td><td className="mono">{r.ip ?? "—"}</td><td className="mono muted">{r.diff ? JSON.stringify(r.diff) : ""}</td></tr>)}
        </tbody>
      </table>{rows.length === 0 && <div className="empty">Nothing recorded yet.</div>}</div></section>
    </>
  );
}
