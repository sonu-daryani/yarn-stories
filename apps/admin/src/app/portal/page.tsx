import type { Metadata } from "next";
import { requirePermission } from "@/server/dal";
import { can } from "@/server/permissions";
import { q } from "@/server/db";
import { formatDate, formatMoney } from "@/server/format";

export const metadata: Metadata = { title: "Dashboard" };

type Counts = { orders: string; revenue: string; pending: string; customers: string; orders_30: string; revenue_30: string; customers_30: string };

export default async function Dashboard() {
  const me = await requirePermission("dashboard.view");
  const showOrders = can(me.role, "orders.read");
  const showCustomers = can(me.role, "customers.read");

  const [c] = showOrders || showCustomers
    ? await q<Counts>(`
        select
          (select count(*) from orders) as orders,
          (select coalesce(sum(total), 0) from orders) as revenue,
          (select count(*) from orders where status in ('Processing', 'Pending')) as pending,
          (select count(*) from users) as customers,
          (select count(*) from orders where placed_at > now() - interval '30 days') as orders_30,
          (select coalesce(sum(total), 0) from orders where placed_at > now() - interval '30 days') as revenue_30,
          (select count(*) from users where created_at > now() - interval '30 days') as customers_30`)
    : [undefined];

  const recent = showOrders
    ? await q<{ id: string; order_number: string; placed_at: Date; status: string; total: string; items: number; name: string | null }>(
        "select id, order_number, placed_at, status, total, items, customer->>'name' as name from orders order by placed_at desc limit 8")
    : [];

  return (
    <>
      <div className="page-title"><h1>Hello, {me.name.split(" ")[0]}</h1><p>Live numbers from the store database.</p></div>
      {c && (
        <div className="metrics">
          {showOrders && <article className="metric-card"><div className="metric-head">Orders</div><div className="metric-value">{c.orders}</div><div className="metric-foot"><span>{c.orders_30} in the last 30 days</span></div></article>}
          {showOrders && <article className="metric-card"><div className="metric-head">Order value</div><div className="metric-value">{formatMoney(c.revenue)}</div><div className="metric-foot"><span>{formatMoney(c.revenue_30)} in the last 30 days</span></div></article>}
          {showOrders && <article className="metric-card"><div className="metric-head">Awaiting action</div><div className="metric-value">{c.pending}</div><div className="metric-foot"><span>Processing or pending</span></div></article>}
          {showCustomers && <article className="metric-card"><div className="metric-head">Customers</div><div className="metric-value">{c.customers}</div><div className="metric-foot"><span>{c.customers_30} new in the last 30 days</span></div></article>}
        </div>
      )}
      {showOrders && (
        <section className="panel">
          <div className="panel-heading"><div><h2>Latest orders</h2></div><a className="text-button" href="/portal/orders">All orders</a></div>
          <div className="table-scroll">
            <table>
              <thead><tr><th>ORDER</th><th>CUSTOMER</th><th>STATUS</th><th>ITEMS</th><th>TOTAL</th></tr></thead>
              <tbody>
                {recent.map((o) => <tr key={o.id}><td><b className="order-id">{o.order_number}</b><small>{formatDate(o.placed_at)}</small></td><td>{o.name ?? "Guest"}</td><td>{o.status}</td><td>{o.items}</td><td className="amount">{formatMoney(o.total)}</td></tr>)}
              </tbody>
            </table>
            {recent.length === 0 && <div className="empty">No orders yet.</div>}
          </div>
        </section>
      )}
      {!showOrders && !showCustomers && <section className="panel"><p>Your role has no data sections yet. Content tools will appear here as they are added.</p></section>}
    </>
  );
}
