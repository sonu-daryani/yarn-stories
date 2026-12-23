import { LogOut, Menu } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { requireAdmin } from "@/server/dal";
import { can } from "@/server/permissions";
import { NavLinks, type NavGroup, type NavItem } from "./NavLinks";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  const groups: NavGroup[] = [{ title: "Overview", items: [{ href: "/portal", label: "Dashboard", icon: "dashboard" }] }];
  const store: NavItem[] = [];
  if (can(me.role, "orders.read")) store.push({ href: "/portal/orders", label: "Orders", icon: "orders" });
  if (can(me.role, "catalog.manage")) store.push({ href: "/portal/c/products", label: "Products", icon: "products" }, { href: "/portal/c/categories", label: "Categories", icon: "categories" });
  if (can(me.role, "coupons.manage")) store.push({ href: "/portal/c/coupons", label: "Coupons", icon: "coupons" });
  if (store.length) groups.push({ title: "Store", items: store });
  if (can(me.role, "content.manage")) groups.push({ title: "Content", items: [{ href: "/portal/c/banners", label: "Banners", icon: "banners" }, { href: "/portal/c/reels", label: "Reels", icon: "reels" }, { href: "/portal/c/pages", label: "Pages", icon: "pages" }, { href: "/portal/c/posts", label: "Blog posts", icon: "posts" }] });
  if (can(me.role, "customers.read")) groups.push({ title: "Customers", items: [{ href: "/portal/customers", label: "Customers", icon: "customers" }] });
  const admin: NavItem[] = [];
  if (can(me.role, "team.manage")) admin.push({ href: "/portal/team", label: "Team", icon: "team" });
  if (can(me.role, "audit.read")) admin.push({ href: "/portal/audit", label: "Activity log", icon: "audit" });
  admin.push({ href: "/portal/account", label: "My account", icon: "account" });
  groups.push({ title: "Admin", items: admin });

  return (
    <div className="app-shell">
      <input type="checkbox" id="nav-toggle" className="nav-toggle" aria-label="Menu" />
      <aside className="sidebar">
        <a className="brand" href="/portal"><span className="brand-mark">ks</span><span className="brand-name">yarn tales<small>STUDIO ADMIN</small></span></a>
        <nav className="side-nav" aria-label="Main"><NavLinks groups={groups} /></nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="profile-avatar">{me.name.slice(0, 1).toUpperCase()}</div>
            <span><b>{me.name}</b><small>{me.role === "OWNER" ? "Owner (superadmin)" : me.role.toLowerCase()}</small></span>
          </div>
          <form action={logoutAction}><button className="nav-link"><LogOut size={17} />Sign out</button></form>
        </div>
      </aside>
      <label htmlFor="nav-toggle" className="nav-scrim" aria-hidden="true" />
      <section className="main-area">
        <header className="topbar"><label htmlFor="nav-toggle" className="menu-btn" aria-label="Open menu"><Menu size={19} /></label><div className="breadcrumbs">Workspace</div><div className="top-actions"><span className="secure-pill">Signed in as {me.email}</span></div></header>
        <div className="content">{children}</div>
      </section>
    </div>
  );
}
