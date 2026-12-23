import { Fragment } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { Reveal } from "@/components/motion/Reveal";
import { fadeInUp } from "@/lib/motion";
import { brand, whatsappUrl } from "@/lib/brand";
import { HelpLinks } from "@/components/HelpLinks";

const footerLinks = {
  Shop: [
    { label: "All Products", href: "/shop" },
    { label: "Keychains", href: "/shop?category=keychains" },
    { label: "Plushies", href: "/shop?category=plushies" },
    { label: "Accessories", href: "/shop?category=accessories" },
    { label: "Home & Car Decor", href: "/shop?category=decor" },
  ],
  Account: [
    { label: "My Account", href: "/account" },
    { label: "Checkout", href: "/checkout" },
  ],
  Contact: [
    { label: "WhatsApp", href: whatsappUrl("Hi Yarn Stories, I have a question.") },
    { label: "Instagram", href: brand.instagramUrl },
    { label: "Email us", href: `mailto:${brand.email}` },
    { label: "Custom Orders", href: "/#custom" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-brand-ink text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Reveal variants={fadeInUp} className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <BrandLogo variant="light" size="h-16 w-60" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed">
              Handmade crochet keychains, plushies and custom orders, made with love, one stitch at a time.
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <Fragment key={title}>
            {title === "Contact" && <HelpLinks />}
            <div>
              <h3 className="text-sm font-semibold text-white">{title}</h3>
              <ul className="mt-4 space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm transition-colors hover:text-brand-accent">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            </Fragment>
          ))}
        </Reveal>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
          <p className="text-xs">
            &copy; {new Date().getFullYear()} {brand.name}. All rights reserved.
          </p>
          <p className="text-xs text-brand-accent uppercase">{brand.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
