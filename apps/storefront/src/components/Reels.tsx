"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import type { Reel } from "@/data/reels";
import { Reveal } from "@/components/motion/Reveal";
import { ReelsModal } from "@/components/ReelsModal";
import { staggerContainer, fadeInUp } from "@/lib/motion";
import { brand } from "@/lib/brand";

function ReelCard({ reel, onOpen }: { reel: Reel; onOpen: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);

  const startPreview = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Rejects if the pointer leaves before playback starts; safe to ignore.
    videoRef.current?.play().catch(() => {});
  };

  const stopPreview = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0.1;
  };

  return (
    <motion.button
      type="button"
      variants={fadeInUp}
      onClick={onOpen}
      // Touch has no hover, so a tap goes straight to the full player.
      onPointerEnter={(e) => e.pointerType === "mouse" && startPreview()}
      onPointerLeave={stopPreview}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && startPreview()}
      onBlur={stopPreview}
      className="group relative aspect-[9/16] w-44 shrink-0 scroll-snap-item overflow-hidden rounded-3xl bg-brand-ink text-left shadow-md ring-1 ring-black/5 transition-shadow duration-300 hover:shadow-2xl hover:ring-2 hover:ring-brand-primary sm:w-56 dark:ring-white/10"
      aria-label={`Play reel: ${reel.caption}`}
    >
      <video
        ref={videoRef}
        src={`${reel.videoUrl}#t=0.1`}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          const { currentTime, duration } = e.currentTarget;
          if (barRef.current && duration) {
            barRef.current.style.width = `${Math.min(100, (currentTime / duration) * 100)}%`;
          }
        }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

      <span
        className={`absolute inset-x-4 top-3 h-0.5 overflow-hidden rounded-full bg-white/30 transition-opacity ${playing ? "opacity-100" : "opacity-0"}`}
        aria-hidden
      >
        <span ref={barRef} className="block h-full w-0 bg-white" />
      </span>

      <span
        className={`absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-lg transition-all duration-300 ${playing ? "scale-50 opacity-0" : "scale-100 opacity-100"}`}
        aria-hidden
      >
        <Play className="ml-0.5 h-5 w-5 fill-brand-primary text-brand-primary" />
      </span>

      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-white">{reel.caption}</p>
        <div className="mt-2 flex items-center gap-2">
          <Image src="/yarn/mark-dark.png" alt="" width={700} height={700} className="h-5 w-5 shrink-0 object-contain dark:hidden" />
          <Image src="/yarn/mark-light.png" alt="" width={700} height={700} className="hidden h-5 w-5 shrink-0 object-contain dark:block" />
          <span className="truncate text-[11px] text-white/80">{brand.instagramHandle}</span>
        </div>
      </div>
    </motion.button>
  );
}

export function Reels({ reels }: { reels: Reel[] }) {
  const [active, setActive] = useState<number | null>(null);
  if (!reels.length) return null;

  return (
    <section className="overflow-hidden bg-white py-16 sm:py-20 dark:bg-[#231815]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-semibold tracking-widest text-brand-primary uppercase">
            #YarnStoriesStyle
          </span>
          <h2 className="mt-2 text-3xl font-bold text-brand-ink sm:text-4xl dark:text-slate-100">
            From Our Community
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-muted">
            Hover for a peek, tap to watch and shop.
          </p>
        </div>

        <div className="relative mt-8">
          <Reveal
            variants={staggerContainer}
            className="scroll-snap-x scroll-fade-edges no-scrollbar flex gap-4 overflow-x-auto px-6 py-4 sm:gap-5"
          >
            {reels.map((reel, i) => (
              <ReelCard key={reel.id} reel={reel} onOpen={() => setActive(i)} />
            ))}
          </Reveal>
          <p className="mt-2 text-center text-xs text-brand-muted sm:hidden">
            Swipe to explore more →
          </p>
        </div>
      </div>

      <ReelsModal reels={reels} index={active} onChange={setActive} onClose={() => setActive(null)} />
    </section>
  );
}
