"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, LayoutDashboard, ShieldCheck, ShoppingBag, UserCog, UsersRound } from "lucide-react";

const ICONS = { dashboard: LayoutDashboard, orders: ShoppingBag, customers: UsersRound, team: UserCog, audit: Activity, account: ShieldCheck };

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS };

export function NavLinks({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <>
      {items.map(({ href, label, icon }) => {
        const Icon = ICONS[icon];
        const on = href === "/portal" ? path === href : path.startsWith(href);
        return <Link key={href} href={href} className={`nav-link ${on ? "selected" : ""}`} prefetch={false}><Icon size={17} /><span>{label}</span></Link>;
      })}
    </>
  );
}
