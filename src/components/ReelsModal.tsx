"use client";

import { productPath } from "@/lib/product-url";
import { media } from "@/lib/media";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, ShoppingBag, Volume2, VolumeX, X } from "lucide-react";
import type { Reel } from "@/data/reels";
import { products } from "@/data/products";
import { brand, formatPrice } from "@/lib/brand";

const iconButton =
  "flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/60";

type PlayerProps = {
  reels: Reel[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
};

function Player({ reels, index, onChange, onClose }: PlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const swipeStart = useRef<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);

  const reel = reels[index];
  const product = products.find((p) => p.cuid === reel.productCuid);
  const go = (step: number) => onChange((index + step + reels.length) % reels.length);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.play().catch((error: Error) => {
      // Browsers may block autoplay with sound; fall back to muted.
      if (error.name !== "NotAllowedError") return;
      video.muted = true;
      setMuted(true);
      video.play().catch(() => {});
    });
  }, [reel.videoUrl]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onChange((index + 1) % reels.length);
      else if (e.key === "ArrowLeft") onChange((index - 1 + reels.length) % reels.length);
      else if (e.key === "m") setMuted((m) => !m);
      else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        const video = videoRef.current;
        if (video?.paused) video.play().catch(() => {});
        else video?.pause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, reels.length, onChange, onClose]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const neighbour = (step: number) => {
    const other = reels[(index + step + reels.length) % reels.length];
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          go(step);
        }}
        className="group relative hidden aspect-[9/16] h-[50vh] shrink-0 overflow-hidden rounded-2xl opacity-40 transition-all duration-300 hover:opacity-80 lg:block"
        aria-label={step < 0 ? "Previous reel" : "Next reel"}
      >
        <video src={`${other.videoUrl}#t=0.1`} muted playsInline preload="metadata" aria-hidden className="h-full w-full object-cover" />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className={iconButton}>
            {step < 0 ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </span>
        </span>
      </button>
    );
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center gap-6 bg-black/85 p-4 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      {neighbour(-1)}

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={reel.caption}
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 10 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[9/16] h-[min(88vh,calc((100vw-2rem)*16/9))] shrink-0 overflow-hidden rounded-3xl bg-black shadow-2xl ring-1 ring-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        <video
          key={reel.videoUrl}
          ref={videoRef}
          src={reel.videoUrl}
          muted={muted}
          playsInline
          onPlay={() => setPaused(false)}
          onPause={(e) => !e.currentTarget.ended && setPaused(true)}
          onEnded={() => go(1)}
          onTimeUpdate={(e) => {
            const { currentTime, duration } = e.currentTarget;
            if (barRef.current && duration) {
              barRef.current.style.transform = `scaleX(${currentTime / duration})`;
            }
          }}
          onClick={togglePlay}
          onPointerDown={(e) => (swipeStart.current = e.clientX)}
          onPointerUp={(e) => {
            const start = swipeStart.current;
            if (start !== null && Math.abs(e.clientX - start) > 60) go(e.clientX < start ? 1 : -1);
          }}
          className="h-full w-full cursor-pointer touch-pan-y object-cover"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 to-transparent" />

        <div className="absolute inset-x-3 top-3 flex gap-1" aria-hidden>
          {reels.map((r, i) => (
            <span key={r.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
              {i < index && <span className="block h-full bg-white" />}
              {i === index && <span key={r.id} ref={barRef} className="block h-full origin-left scale-x-0 bg-white" />}
            </span>
          ))}
        </div>

        <div className="absolute inset-x-3 top-7 flex items-center gap-2">
          <Image src={media("/yarn/logo.jpg")} alt="" width={32} height={32} className="h-8 w-8 rounded-full ring-1 ring-white/60" />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white">{brand.instagramHandle}</span>
          <button type="button" onClick={() => setMuted((m) => !m)} className={iconButton} aria-label={muted ? "Unmute" : "Mute"}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button type="button" onClick={onClose} className={iconButton} aria-label="Close reel" autoFocus>
            <X className="h-4 w-4" />
          </button>
        </div>

        {paused && (
          <span className="pointer-events-none absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm">
            <Play className="ml-1 h-7 w-7 fill-white text-white" />
          </span>
        )}

        <div className="absolute inset-x-3 bottom-3 space-y-3">
          <p className="px-1 text-sm font-medium text-white">{reel.caption}</p>
          {product && (
            <Link
              href={productPath(product)}
              onClick={onClose}
              className="flex items-center gap-3 rounded-2xl bg-white/95 p-2 shadow-lg transition-transform hover:scale-[1.02]"
            >
              <Image src={product.image} alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-[#4a2f27]">{product.name}</span>
                <span className="block text-sm font-bold text-brand-primary">{formatPrice(product.price)}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-3 py-2 text-xs font-semibold text-white">
                <ShoppingBag className="h-3.5 w-3.5" />
                Shop
              </span>
            </Link>
          )}
        </div>
      </motion.div>

      {neighbour(1)}
    </motion.div>
  );
}

export function ReelsModal({
  index,
  ...props
}: Omit<PlayerProps, "index"> & { index: number | null }) {
  return (
    <AnimatePresence>
      {index !== null && <Player index={index} {...props} />}
    </AnimatePresence>
  );
}
