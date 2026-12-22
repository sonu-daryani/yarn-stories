import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { listOrders, listWishlist } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [orders, wishlist] = await Promise.all([listOrders(user.id), listWishlist(user.id)]);
  // 1 point per ₹10 of delivered order value, capped per order.
  const rewardPoints = orders
    .filter((o) => o.status === "Delivered")
    .reduce((sum, o) => sum + Math.min(Math.floor(o.total / 10), 5000), 0);

  return NextResponse.json({
    totalOrders: orders.length,
    wishlistCount: wishlist.length,
    rewardPoints,
  });
}
