"use client";

import { formatPrice, FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from "@/lib/brand";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/hooks/use-cart";
import { CartUpsell } from "@/components/CartUpsell";

export function CartDrawer() {
  const {
    items,
    subtotal,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useCart();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={closeCart}
            aria-hidden
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-[#231815]"
            role="dialog"
            aria-label="Shopping cart"
          >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-[#3b2a24]">
          <h2 className="flex items-center gap-2 text-lg font-bold text-brand-ink dark:text-slate-100">
            <ShoppingBag className="h-5 w-5 text-brand-primary" />
            Your Cart ({items.length})
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-full p-2 hover:bg-brand-surface"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-16 w-16 text-slate-200 dark:text-slate-700" />
              <p className="mt-4 font-medium text-brand-ink dark:text-slate-100">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-brand-muted">
                Add items to get started
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 rounded-lg bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.cuid}
                  className="flex gap-4 rounded-lg border border-slate-100 p-3 dark:border-[#3b2a24]"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-brand-surface">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <p className="line-clamp-2 text-sm font-semibold text-brand-ink dark:text-slate-100">
                      {item.name}
                    </p>
                    <p className="mt-1 text-sm font-bold text-brand-primary">
                      {formatPrice(item.price)}
                    </p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-[#4d372f]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.cuid, item.quantity - 1)
                          }
                          className="p-1.5 hover:text-brand-primary"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.cuid, item.quantity + 1)
                          }
                          className="p-1.5 hover:text-brand-primary"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cuid)}
                        className="p-1.5 text-brand-muted hover:text-red-500"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {/* Scrolls with the items, so it never squeezes them on short screens. */}
          {items.length > 0 && (
            <div className="-mx-5 mt-4">
              <CartUpsell items={items} />
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-100 p-5 dark:border-[#3b2a24]">
            <div className="mb-4 flex justify-between text-sm">
              <span className="text-brand-muted">Subtotal</span>
              <span className="text-lg font-bold text-brand-ink dark:text-slate-100">
                {formatPrice(subtotal)}
              </span>
            </div>
            <p className="mb-4 text-xs text-brand-muted">
              {subtotal >= FREE_SHIPPING_THRESHOLD
                ? "You get free delivery on this order."
                : `Delivery ${formatPrice(SHIPPING_COST)}. Add ${formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free delivery.`}
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full rounded-lg bg-brand-primary py-3.5 text-center text-sm font-semibold text-white uppercase transition-colors hover:bg-brand-primary-dark"
            >
              Checkout
            </Link>
            <button
              type="button"
              onClick={clearCart}
              className="mt-2 w-full py-2 text-xs text-brand-muted hover:text-red-500"
            >
              Clear cart
            </button>
          </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
