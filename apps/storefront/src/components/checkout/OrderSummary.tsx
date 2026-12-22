"use client";

import { formatPrice, FREE_SHIPPING_THRESHOLD as SHIPPING_THRESHOLD, SHIPPING_COST } from "@/lib/brand";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/hooks/use-cart";


export function OrderSummary({ showCheckoutButton = false }: { showCheckoutButton?: boolean }) {
  const { items, subtotal, updateQuantity } = useCart();
  const shipping = subtotal >= SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_COST;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-100 bg-white p-6 text-center shadow-sm dark:border-[#3b2a24] dark:bg-[#231815]">
        <p className="font-medium text-brand-ink dark:text-slate-100">Your cart is empty</p>
        <Link
          href="/#products"
          className="mt-4 inline-block text-sm font-semibold text-brand-primary hover:underline"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm dark:border-[#3b2a24] dark:bg-[#231815]">
      <h2 className="text-lg font-bold text-brand-ink dark:text-slate-100">Order Summary</h2>
      <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto">
        {items.map((item) => (
          <li key={item.cuid} className="flex gap-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-brand-surface">
              <Image
                src={item.image}
                alt={item.name}
                fill
                className="object-cover"
                sizes="56px"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-brand-ink dark:text-slate-100">
                {item.name}
              </p>
              <p className="text-sm text-brand-primary">
                {formatPrice(item.price)}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.cuid, item.quantity - 1)}
                  className="rounded border border-slate-200 p-0.5 hover:border-brand-primary dark:border-[#4d372f]"
                  aria-label="Decrease"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="text-xs font-medium">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.cuid, item.quantity + 1)}
                  className="rounded border border-slate-200 p-0.5 hover:border-brand-primary dark:border-[#4d372f]"
                  aria-label="Increase"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
            <p className="text-sm font-semibold text-brand-ink dark:text-slate-100">
              {formatPrice(item.price * item.quantity)}
            </p>
          </li>
        ))}
      </ul>

      <dl className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-sm dark:border-[#3b2a24]">
        <div className="flex justify-between">
          <dt className="text-brand-muted">Subtotal</dt>
          <dd className="font-medium text-brand-ink dark:text-slate-100">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-brand-muted">Delivery</dt>
          <dd className="font-medium text-brand-ink dark:text-slate-100">
            {shipping === 0 ? "Free" : formatPrice(shipping)}
          </dd>
        </div>
        {subtotal > 0 && subtotal < SHIPPING_THRESHOLD && (
          <p className="text-xs text-brand-primary">
            Add {formatPrice(SHIPPING_THRESHOLD - subtotal)} more for free delivery
          </p>
        )}
        <div className="flex justify-between border-t border-slate-100 pt-2 text-base dark:border-[#3b2a24]">
          <dt className="font-bold text-brand-ink dark:text-slate-100">Total</dt>
          <dd className="font-bold text-brand-primary">{formatPrice(total)}</dd>
        </div>
      </dl>

      {showCheckoutButton && (
        <Link
          href="/checkout"
          className="mt-6 block w-full rounded-lg bg-brand-primary py-3 text-center text-sm font-semibold text-white uppercase transition-colors hover:bg-brand-primary-dark"
        >
          Proceed to Checkout
        </Link>
      )}
    </div>
  );
}

export function useOrderTotals() {
  const { subtotal } = useCart();
  const shipping = subtotal >= SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_COST;
  return { subtotal, shipping, total: subtotal + shipping };
}
