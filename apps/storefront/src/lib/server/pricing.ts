import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from "@/lib/brand";
import { getProducts } from "@/lib/server/content";
import type { OrderLine } from "@/lib/server/db";

/** Works out an order from the published products on the server; prices sent by the browser are ignored. */
export async function priceOrder(requested: { cuid: string; quantity: number }[]) {
  const products = await getProducts();
  const lines: OrderLine[] = [];
  for (const { cuid, quantity } of requested) {
    const product = products.find((p) => p.cuid === cuid);
    if (!product) return null;
    const existing = lines.find((l) => l.cuid === cuid);
    if (existing) existing.quantity += quantity;
    else lines.push({ cuid, name: product.name, unitPrice: product.price, quantity });
  }
  if (lines.some((l) => l.quantity > 99)) return null;
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  return { lines, subtotal, deliveryFee };
}
