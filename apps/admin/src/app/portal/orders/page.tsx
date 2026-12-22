import type { Metadata } from "next";
import { requirePermission } from "@/server/dal";
import { q } from "@/server/db";
import { formatDate, formatMoney } from "@/server/format";

export const metadata: Metadata = { title: "Orders" };
const PAGE = 25;

export default async function Orders({ searchParams }: { searchParams: Promise<{ page?: string; q?: string }> }) {
  await requirePermission("orders.read");
  const sp = await searchParams;
  const page = Math.max(1, Math.min(10_000, Number.parseInt(sp.page ?? "1", 10) || 1));
  const term = (sp.q ?? "").trim().slice(0, 80);
  const like = `%${term.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;

  const rows = await q<{ id: string; order_number: string; placed_at: Date; status: string; payment_status: string; fulfillment_status: string; total: string; items: number; name: string | null; email: string | null }>(
    `select id, order_number, placed_at, status, payment_status::text, fulfillment_status::text, total, items,
            customer->>'name' as name, customer->>'email' as email
       from orders
      where $1 = '' or order_number ilike $2 or customer->>'name' ilike $2 or customer->>'email' ilike $2
      order by placed_at desc limit $3 offset $4`,
    [term, like, PAGE + 1, (page - 1) * PAGE],
  );
  const more = rows.length > PAGE;
  const shown = rows.slice(0, PAGE);
  const link = (p: number) => `/portal/orders?page=${p}${term ? `&q=${encodeURIComponent(term)}` : ""}`;

  return (
    <>
      <div className="page-title"><h1>Orders</h1><p>Read only for now. Status changes arrive with the next release.</p></div>
      <section className="panel">
        <form className="table-toolbar" method="get"><div className="search-box"><input name="q" defaultValue={term} placeholder="Order number, name or email" aria-label="Search orders" /></div><button className="filter-button">Search</button></form>
        <div className="table-scroll">
          <table>
            <thead><tr><th>ORDER</th><th>CUSTOMER</th><th>STATUS</th><th>PAYMENT</th><th>FULFILMENT</th><th>TOTAL</th></tr></thead>
            <tbody>
              {shown.map((o) => (
                <tr key={o.id}>
                  <td><b className="order-id">{o.order_number}</b><small>{formatDate(o.placed_at)}</small></td>
                  <td><b>{o.name ?? "Guest"}</b><small>{o.email ?? ""}</small></td>
                  <td>{o.status}</td><td>{o.payment_status}</td><td>{o.fulfillment_status}</td>
                  <td className="amount">{formatMoney(o.total)}<small>{o.items} item{o.items === 1 ? "" : "s"}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <div className="empty">{term ? "No orders match that search." : "No orders yet."}</div>}
        </div>
        <div className="pager">{page > 1 && <a href={link(page - 1)}>Previous</a>}{more && <a href={link(page + 1)}>Next</a>}</div>
      </section>
    </>
  );
}
