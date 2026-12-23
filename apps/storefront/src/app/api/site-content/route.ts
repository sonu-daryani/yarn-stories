import { NextResponse } from "next/server";
import { reels } from "@/data/reels";
import { sitePages } from "@/data/pages";
import { heroSlides } from "@/components/hero/hero-data";

export const dynamic = "force-dynamic";

// The wording and media the site shipped with. The admin portal reads this once to copy
// them into its own tables ("Import current shop content"). Public content only.
export async function GET() {
  return NextResponse.json({
    reels: reels.map((r) => ({ videoUrl: r.videoUrl, posterUrl: r.posterUrl ?? null, caption: r.caption, productCuid: r.productCuid ?? null })),
    pages: sitePages,
    slides: heroSlides.map((s) => ({
      eyebrow: s.eyebrow, title: s.title, highlight: s.highlight, description: s.description, image: s.image, imageAlt: s.imageAlt,
      ctaPrimary: s.ctaPrimary, ctaSecondary: s.ctaSecondary,
    })),
  });
}
