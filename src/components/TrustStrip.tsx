"use client";

import { Headphones, ShieldCheck, Truck, Users } from "lucide-react";
import { motion } from "framer-motion";
import { Reveal } from "@/components/motion/Reveal";
import { staggerContainer, fadeInUp } from "@/lib/motion";
import { formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/brand";

const items = [
  { icon: ShieldCheck, title: "Handmade", subtitle: "One stitch at a time" },
  { icon: Truck, title: "Free Delivery", subtitle: `On orders of ${formatPrice(FREE_SHIPPING_THRESHOLD)} or more` },
  { icon: Users, title: "Custom Orders", subtitle: "Your colours, your idea" },
  { icon: Headphones, title: "Here to Help", subtitle: "Message us on WhatsApp" },
];

export function TrustStrip() {
  return (
    <section className="border-t border-slate-100 bg-white py-10 dark:border-[#3b2a24] dark:bg-[#231815]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal
          variants={staggerContainer}
          className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4"
        >
          {items.map(({ icon: Icon, title, subtitle }) => (
            <motion.div
              key={title}
              variants={fadeInUp}
              whileHover={{ y: -2 }}
              className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-brand-surface/80 dark:hover:bg-[#2c1f1b]/60"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-primary/10 text-brand-primary transition-all duration-300 group-hover:scale-105 group-hover:bg-brand-primary group-hover:text-white group-hover:shadow-lg group-hover:shadow-brand-primary/25">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-brand-ink dark:text-slate-100">
                  {title}
                </p>
                <p className="text-xs text-brand-muted">{subtitle}</p>
              </div>
            </motion.div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
