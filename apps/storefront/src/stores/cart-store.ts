import { create } from "zustand";
import { persist } from "zustand/middleware";
import { products, type Product } from "@/data/products";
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
      // Saved carts keep only the choice and quantity; name, price and photo are
      // taken from the catalogue, so edited or outdated prices are not reused.
      merge: (saved, current) => {
        const items = ((saved as { items?: CartItem[] })?.items ?? []).flatMap((item) => {
          const product = products.find((p) => p.cuid === item.cuid);
          // Supplier (CJ) products are not in this list and are left as saved.
          const latest = product ?? (item.source === "cj" ? item : null);
          const quantity = Math.min(99, Math.max(1, Math.floor(Number(item.quantity)) || 1));
          return latest ? [{ ...latest, quantity }] : [];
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
