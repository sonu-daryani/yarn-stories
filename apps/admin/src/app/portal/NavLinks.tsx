"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, FileText, ImageIcon, LayoutDashboard, Newspaper, Film, Package, ShieldCheck, ShoppingBag, Tags, Ticket, UserCog, UsersRound } from "lucide-react";

const ICONS = { dashboard: LayoutDashboard, orders: ShoppingBag, customers: UsersRound, team: UserCog, audit: Activity, account: ShieldCheck, products: Package, categories: Tags, coupons: Ticket, banners: ImageIcon, reels: Film, pages: FileText, posts: Newspaper };

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS };
export type NavGroup = { title: string; items: NavItem[] };

export function NavLinks({ groups }: { groups: NavGroup[] }) {
  const path = usePathname();
  return (
    <>
      {groups.map((g) => (
        <div className="nav-group" key={g.title}>
          <label>{g.title.toUpperCase()}</label>
          {g.items.map(({ href, label, icon }) => {
            const Icon = ICONS[icon];
            const on = href === "/portal" ? path === href : path.startsWith(href);
            return <Link key={href} href={href} className={`nav-link ${on ? "selected" : ""}`} prefetch={false}><Icon size={17} /><span>{label}</span></Link>;
          })}
        </div>
      ))}
    </>
  );
}
