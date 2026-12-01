"use client";

import { X } from "lucide-react";
import type { CatalogCategory } from "@/stores/catalog-store";

export type ShopFilters = {
  category: string | null;
  maxPrice: number;
  minRating: number;
  search: string;
};

export function countActiveFilters(f: ShopFilters, maxPrice: number): number {
  let n = 0;
  if (f.category) n++;
  if (f.maxPrice < maxPrice) n++;
  if (f.minRating > 0) n++;
  if (f.search.trim()) n++;
  return n;
}

type ShopFiltersSidebarProps = {
  categories: CatalogCategory[];
  filters: ShopFilters;
  maxPrice: number;
  setFilters: (updater: (f: ShopFilters) => ShopFilters) => void;
  onClear: () => void;
};

export function ShopFiltersSidebar({
  categories,
  filters,
  maxPrice,
  setFilters,
  onClear,
}: ShopFiltersSidebarProps) {
  const activeCount = countActiveFilters(filters, maxPrice);

  return (
    <div className="space-y-8">
      {activeCount > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline"
        >
          <X className="h-3.5 w-3.5" />
          Clear all filters ({activeCount})
        </button>
      )}

      <div>
        <h3 className="text-sm font-bold tracking-wide text-brand-ink uppercase dark:text-slate-100">
          Categories
        </h3>
        <div className="mt-4 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setFilters((f) => ({ ...f, category: null }))}
            className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
              filters.category === null
                ? "bg-brand-primary text-white"
                : "text-brand-ink hover:bg-brand-surface dark:text-slate-100"
            }`}
          >
            All Products
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, category: cat.id }))}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                filters.category === cat.id
                  ? "bg-brand-primary text-white"
                  : "text-brand-ink hover:bg-brand-surface dark:text-slate-100"
              }`}
            >
              <span className="flex items-center gap-2">
                {cat.icon && <span>{cat.icon}</span>}
                {cat.name}
              </span>
              {typeof cat.count === "number" && (
                <span
                  className={`text-xs ${
                    filters.category === cat.id ? "text-white/80" : "text-brand-muted"
                  }`}
                >
                  {cat.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold tracking-wide text-brand-ink uppercase dark:text-slate-100">
          Price Range
        </h3>
        <div className="mt-4">
          <input
            type="range"
            min={0}
            max={maxPrice}
            step={50}
            value={filters.maxPrice}
            onChange={(e) =>
              setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))
            }
            className="w-full"
            aria-label="Maximum price"
          />
          <div className="mt-2 flex items-center justify-between text-xs text-brand-muted">
            <span>₹0</span>
            <span className="font-semibold text-brand-ink dark:text-slate-100">
              Up to ₹{filters.maxPrice}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
