import type { Metadata } from "next";
import { requirePermission } from "@/server/dal";
import { q } from "@/server/db";
import { formatDate, formatMoney } from "@/server/format";

export const metadata: Metadata = { title: "Customers" };
const PAGE = 25;

export default async function Customers({ searchParams }: { searchParams: Promise<{ page?: string; q?: string }> }) {
  await requirePermission("customers.read");
  const sp = await searchParams;
  const page = Math.max(1, Math.min(10_000, Number.parseInt(sp.page ?? "1", 10) || 1));
  const term = (sp.q ?? "").trim().slice(0, 80);
  const like = `%${term.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;

  // password_hash is never selected: the database role is not allowed to read it either.
  const rows = await q<{ id: string; name: string; email: string; created_at: Date; orders: string; spent: string }>(
    `select u.id, u.name, u.email, u.created_at,
            (select count(*) from orders o where o.user_id = u.id) as orders,
            (select coalesce(sum(o.total), 0) from orders o where o.user_id = u.id) as spent
       from users u
      where $1 = '' or u.name ilike $2 or u.email ilike $2
      order by u.created_at desc limit $3 offset $4`,
    [term, like, PAGE + 1, (page - 1) * PAGE],
  );
  const more = rows.length > PAGE;
  const shown = rows.slice(0, PAGE);
  const link = (p: number) => `/portal/customers?page=${p}${term ? `&q=${encodeURIComponent(term)}` : ""}`;

  return (
    <>
      <div className="page-title"><h1>Customers</h1><p>People with a storefront account.</p></div>
      <section className="panel">
        <form className="table-toolbar" method="get"><div className="search-box"><input name="q" defaultValue={term} placeholder="Name or email" aria-label="Search customers" /></div><button className="filter-button">Search</button></form>
        <div className="table-scroll">
          <table>
            <thead><tr><th>CUSTOMER</th><th>JOINED</th><th>ORDERS</th><th>SPENT</th></tr></thead>
            <tbody>
              {shown.map((u) => <tr key={u.id}><td><b>{u.name}</b><small>{u.email}</small></td><td>{formatDate(u.created_at)}</td><td>{u.orders}</td><td className="amount">{formatMoney(u.spent)}</td></tr>)}
            </tbody>
          </table>
          {shown.length === 0 && <div className="empty">{term ? "No customers match that search." : "No customers yet."}</div>}
        </div>
        <div className="pager">{page > 1 && <a href={link(page - 1)}>Previous</a>}{more && <a href={link(page + 1)}>Next</a>}</div>
      </section>
    </>
  );
}
