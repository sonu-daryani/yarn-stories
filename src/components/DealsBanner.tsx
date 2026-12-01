"use client";

import { media } from "@/lib/media";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { fadeInUp, scaleIn } from "@/lib/motion";
import { whatsappUrl } from "@/lib/brand";

export function DealsBanner() {
  return (
    <section id="custom" className="relative overflow-hidden bg-brand-ink py-16 sm:py-20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-primary/30 via-transparent to-transparent" />
      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-10 px-4 sm:px-6 lg:flex-row lg:justify-between lg:px-8">
        <Reveal variants={fadeInUp} className="text-center lg:text-left">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-primary/30 px-4 py-1.5 text-sm font-medium text-brand-accent">
            <Sparkles className="h-4 w-4" />
            Custom Orders
          </div>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Dreamed it up? <span className="text-brand-accent">We&apos;ll stitch it.</span>
          </h2>
          <p className="mt-3 max-w-md text-slate-300">
            Pick your colours, size or character and send us a message on WhatsApp.
          </p>
          <a
            href={whatsappUrl("Hi Yarn Stories, I would like to place a custom order.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex rounded-lg bg-brand-primary px-6 py-3 text-sm font-semibold text-white uppercase transition-colors hover:bg-brand-primary-dark"
          >
            Chat on WhatsApp
          </a>
        </Reveal>

        <Reveal variants={scaleIn}>
          <div className="relative h-64 w-64 overflow-hidden rounded-3xl ring-1 ring-white/20 sm:h-72 sm:w-72">
            <Image src={media("/yarn/yarn-basket.jpg")} alt="Yarn balls and crochet hooks" fill className="object-cover" sizes="288px" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
