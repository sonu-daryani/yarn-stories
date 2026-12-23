import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { store } from "@/lib/seo";
import { Hero } from "@/components/hero";
import { TrustStrip } from "@/components/TrustStrip";
import { Footer } from "@/components/Footer";
import { ProductSkeletonGrid } from "@/components/ui/ProductSkeleton";
import { getDeals, getHeroSlides, getReels } from "@/lib/server/content";

const Categories = dynamic(
  () => import("@/components/Categories").then((m) => ({ default: m.Categories }))
);

const Reels = dynamic(
  () => import("@/components/Reels").then((m) => ({ default: m.Reels }))
);

const DealsBanner = dynamic(
  () => import("@/components/DealsBanner").then((m) => ({ default: m.DealsBanner }))
);

const ProductGrid = dynamic(
  () => import("@/components/ProductGrid").then((m) => ({ default: m.ProductGrid })),
  {
    loading: () => (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ProductSkeletonGrid count={8} />
      </div>
    ),
  }
);

const Newsletter = dynamic(
  () => import("@/components/Newsletter").then((m) => ({ default: m.Newsletter }))
);

// Content comes from the admin portal; a published change shows up within a minute.
export const revalidate = 60;

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [slides, reels, deals] = await Promise.all([getHeroSlides(), getReels(), getDeals()]);
  return (
    <>
      <JsonLd data={store} />
      <Header />
      <main>
        {slides.length > 0 && <Hero slides={slides} />}
        <Categories />
        <Reels reels={reels} />
        <DealsBanner content={deals} />
        <ProductGrid />
        <Newsletter />
      </main>
      <TrustStrip />
      <Footer />
    </>
  );
}
