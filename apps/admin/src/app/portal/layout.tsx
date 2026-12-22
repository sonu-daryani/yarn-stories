import { LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { requireAdmin } from "@/server/dal";
import { can } from "@/server/permissions";
import { NavLinks, type NavItem } from "./NavLinks";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  const items: NavItem[] = [{ href: "/portal", label: "Dashboard", icon: "dashboard" }];
  if (can(me.role, "orders.read")) items.push({ href: "/portal/orders", label: "Orders", icon: "orders" });
  if (can(me.role, "customers.read")) items.push({ href: "/portal/customers", label: "Customers", icon: "customers" });
  if (can(me.role, "team.manage")) items.push({ href: "/portal/team", label: "Team", icon: "team" });
  if (can(me.role, "audit.read")) items.push({ href: "/portal/audit", label: "Activity log", icon: "audit" });
  items.push({ href: "/portal/account", label: "My account", icon: "account" });

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/portal"><span className="brand-mark">ks</span><span className="brand-name">yarn tales<small>STUDIO ADMIN</small></span></a>
        <nav className="nav-group" aria-label="Main"><NavLinks items={items} /></nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="profile-avatar">{me.name.slice(0, 1).toUpperCase()}</div>
            <span><b>{me.name}</b><small>{me.role === "OWNER" ? "Owner (superadmin)" : me.role.toLowerCase()}</small></span>
          </div>
          <form action={logoutAction}><button className="nav-link"><LogOut size={17} />Sign out</button></form>
        </div>
      </aside>
      <section className="main-area">
        <header className="topbar"><div className="breadcrumbs">Workspace</div><div className="top-actions"><span className="secure-pill">Signed in as {me.email}</span></div></header>
        <div className="content">{children}</div>
      </section>
    </div>
  );
}
