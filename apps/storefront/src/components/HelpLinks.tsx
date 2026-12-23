"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { footerPages } from "@/data/pages";

type PageLink = { slug: string; title: string };

// Starts with the built-in pages, then swaps to what is published in the admin portal.
export function HelpLinks() {
  const [pages, setPages] = useState<PageLink[]>(footerPages);
  useEffect(() => {
    let live = true;
    fetch("/api/pages")
      .then((r) => (r.ok ? (r.json() as Promise<{ pages: PageLink[] }>) : null))
      .then((d) => live && d?.pages && setPages(d.pages))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return (
    <div>
      <h3 className="text-sm font-semibold text-white">Help</h3>
      <ul className="mt-4 space-y-2">
        {pages.map((p) => (
          <li key={p.slug}>
            <Link href={`/${p.slug}`} className="text-sm transition-colors hover:text-brand-accent">
              {p.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
