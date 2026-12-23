import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/data/products";
import { legacyProductIds } from "@/data/legacy-ids";

export type CartItem = Product & { quantity: number };

type CartState = {
  items: CartItem[];
  isCartOpen: boolean;
  isSearchOpen: boolean;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productCuid: string) => void;
  updateQuantity: (productCuid: string, quantity: number) => void;
  clearCart: () => void;
  /** Refreshes name, price and photo from the published list; drops items no longer sold when the list is complete. */
  syncWithCatalog: (latest: Product[], complete: boolean) => void;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isCartOpen: false,
      isSearchOpen: false,

      addToCart: (product, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.cuid === product.cuid);
          const items = existing
            ? state.items.map((i) =>
                i.cuid === product.cuid
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              )
            : [...state.items, { ...product, quantity }];
          return { items, isCartOpen: true };
        }),

      removeFromCart: (productCuid) =>
        set((state) => ({
          items: state.items.filter((i) => i.cuid !== productCuid),
        })),

      updateQuantity: (productCuid, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((i) => i.cuid !== productCuid) };
          }
          return {
            items: state.items.map((i) =>
              i.cuid === productCuid ? { ...i, quantity } : i
            ),
          };
        }),

      clearCart: () => set({ items: [] }),
      syncWithCatalog: (latest, complete) =>
        set((state) => ({
          items: state.items.flatMap((item) => {
            const fresh = latest.find((p) => p.cuid === item.cuid);
            if (fresh) return [{ ...fresh, quantity: item.quantity }];
            return complete ? [] : [item];
          }),
        })),
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      openSearch: () => set({ isSearchOpen: true }),
      closeSearch: () => set({ isSearchOpen: false }),
    }),
    {
      name: "yarn-stories-cart",
      version: 1,
      // Carts saved before products had a cuid used numeric ids.
      migrate: (saved) => {
        const items = ((saved as { items?: (CartItem & { id?: string })[] })?.items ?? [])
          .map(({ id, ...item }) => ({ ...item, cuid: item.cuid ?? legacyProductIds[id ?? ""] }))
          .filter((item) => item.cuid);
        return { items };
      },
      partialize: (state) => ({ items: state.items }),
      // The saved cart is shown first, then syncWithCatalog replaces name, price and photo
      // with the published ones. The server prices every order itself either way.
      merge: (saved, current) => {
        const items = ((saved as { items?: CartItem[] })?.items ?? []).flatMap((item) => {
          const quantity = Math.min(99, Math.max(1, Math.floor(Number(item.quantity)) || 1));
          return item.cuid ? [{ ...item, quantity }] : [];
        });
        return { ...current, items };
      },
    }
  )
);

export function selectItemCount(state: CartState) {
  return state.items.reduce((sum, i) => sum + i.quantity, 0);
}

export function selectSubtotal(state: CartState) {
  return state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
}
