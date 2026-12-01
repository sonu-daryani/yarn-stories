"use client";

import { formatPrice } from "@/lib/brand";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, Heart, Loader2, Minus, Plus, ShoppingCart, Star } from "lucide-react";
import type { Product } from "@/data/products";
import { useAddToCart } from "@/lib/products/use-add-to-cart";
import { getProductImages } from "@/lib/products/gallery";
import { ProductCard } from "@/components/ProductCard";
import { ImageGallery } from "@/components/product/ImageGallery";
import { ProductReviews } from "@/components/product/ProductReviews";
import { Reveal } from "@/components/motion/Reveal";
import { fadeInUp, staggerContainer } from "@/lib/motion";

export function ProductDetail({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const [liked, setLiked] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<"description" | "reviews">("description");
  const { add, adding, added } = useAddToCart(product);
  const images = getProductImages(product);

  const discount =
    product.originalPrice &&
    Math.round(
      ((product.originalPrice - product.price) / product.originalPrice) * 100
    );

  return (
    <div className="bg-brand-surface py-5 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="flex min-w-0 items-center gap-1.5 text-xs whitespace-nowrap text-brand-muted [&>svg]:shrink-0">
          <Link href="/" className="hover:text-brand-primary">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="capitalize">{product.category}</span>
          <ChevronRight className="h-3 w-3" />
          <span className="min-w-0 truncate text-brand-ink dark:text-slate-100">
            {product.name}
          </span>
        </nav>

        <div className="mt-4 grid grid-cols-1 gap-6 rounded-2xl bg-white p-3 shadow-sm sm:mt-6 sm:p-6 md:grid-cols-2 lg:gap-12 dark:bg-[#231815] [&>*]:min-w-0">
          <ImageGallery
            images={images}
            alt={product.name}
            badge={product.badge}
            discount={discount || undefined}
          />

          <Reveal variants={staggerContainer} className="flex flex-col">
            <motion.p
              variants={fadeInUp}
              className="text-xs font-semibold tracking-wide text-brand-primary uppercase"
            >
              {product.category}
            </motion.p>
            <motion.h1
              variants={fadeInUp}
              className="mt-2 text-2xl font-bold text-brand-ink sm:text-3xl dark:text-slate-100"
            >
              {product.name}
            </motion.h1>

            {product.reviews > 0 && (
              <motion.div
                variants={fadeInUp}
                className="mt-3 flex items-center gap-2"
              >
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-medium text-brand-ink dark:text-slate-100">
                    {product.rating}
                  </span>
                </div>
                <span className="text-sm text-brand-muted">
                  ({product.reviews} reviews)
                </span>
              </motion.div>
            )}

            <motion.div
              variants={fadeInUp}
              className="mt-5 flex items-baseline gap-3"
            >
              <span className="text-3xl font-bold text-brand-ink dark:text-slate-100">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-brand-muted line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </motion.div>

            {product.description && (
              <motion.p
                variants={fadeInUp}
                className="mt-5 max-w-prose text-sm leading-relaxed text-brand-muted"
              >
                {product.description}
              </motion.p>
            )}

            <motion.div variants={fadeInUp} className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
              <div className="flex items-center rounded-lg border border-slate-200 dark:border-[#4d372f]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-brand-ink hover:text-brand-primary dark:text-slate-100"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={quantity}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="block w-8 text-center text-sm font-semibold text-brand-ink dark:text-slate-100"
                  >
                    {quantity}
                  </motion.span>
                </AnimatePresence>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-3 text-brand-ink hover:text-brand-primary dark:text-slate-100"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <motion.button
                type="button"
                onClick={() => add(quantity)}
                disabled={adding}
                whileTap={{ scale: 0.98 }}
                className={`order-last flex h-12 basis-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold whitespace-nowrap uppercase transition-colors disabled:opacity-60 xl:order-none xl:flex-1 xl:basis-0 ${
                  added
                    ? "bg-brand-ink text-white"
                    : "bg-brand-primary text-white hover:bg-brand-primary-dark"
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={adding ? "adding" : added ? "added" : "idle"}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.15 }}
                    className="flex items-center gap-2"
                  >
                    {adding ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : added ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <ShoppingCart className="h-4 w-4 shrink-0" />
                    )}
                    {adding ? "Adding…" : added ? "Added to cart" : "Add to Cart"}
                  </motion.span>
                </AnimatePresence>
              </motion.button>

              <button
                type="button"
                onClick={() => setLiked((v) => !v)}
                className="ml-auto flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 transition-colors xl:ml-0 hover:border-red-200 dark:border-[#4d372f] dark:hover:border-red-900/50"
                aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
              >
                <motion.span
                  animate={liked ? { scale: [1, 1.4, 1] } : { scale: 1 }}
                  transition={{ duration: 0.35 }}
                  className="block"
                >
                  <Heart
                    className={`h-4 w-4 ${liked ? "fill-red-500 text-red-500" : "text-brand-muted"}`}
                  />
                </motion.span>
              </button>
            </motion.div>
          </Reveal>
        </div>

        <div className="mt-10 rounded-2xl bg-white p-4 shadow-sm sm:p-6 dark:bg-[#231815]">
          <div className="flex gap-6 border-b border-slate-100 dark:border-[#3b2a24]">
            {(product.reviews > 0
              ? (["description", "reviews"] as const)
              : (["description"] as const)
            ).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`relative pb-3 text-sm font-semibold transition-colors ${
                  tab === t
                    ? "text-brand-primary"
                    : "text-brand-muted hover:text-brand-ink dark:hover:text-slate-100"
                }`}
              >
                {t === "description" ? "Description" : `Reviews (${product.reviews})`}
                {tab === t && (
                  <motion.span
                    layoutId="product-tab-underline"
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-brand-primary"
                  />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="pt-6"
            >
              {tab === "description" ? (
                <p className="max-w-prose text-sm leading-relaxed text-brand-muted">
                  {product.description ?? "No description available for this product yet."}
                </p>
              ) : (
                <ProductReviews product={product} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="text-xl font-bold text-brand-ink sm:text-2xl dark:text-slate-100">
              You may also like
            </h2>
            <Reveal
              variants={staggerContainer}
              className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4"
            >
              {related.map((item) => (
                <ProductCard key={item.cuid} product={item} />
              ))}
            </Reveal>
          </div>
        )}
      </div>
    </div>
  );
}
