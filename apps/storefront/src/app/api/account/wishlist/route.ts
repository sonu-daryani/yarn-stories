import { products } from "@/data/products";
import { readObject, text } from "@/lib/server/input";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { addWishlistItem, listWishlist, removeWishlistItem } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ items: await listWishlist(user.id) });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await readObject(request);
  const productId = text(body?.productId, 64);
  // Only real products can be saved.
  if (!productId || !products.some((p) => p.cuid === productId)) {
    return NextResponse.json(
      { error: "productId is required" },
      { status: 400 }
    );
  }

  await addWishlistItem(user.id, productId);

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await readObject(request);
  const productId = text(body?.productId, 64);
  if (!productId) {
    return NextResponse.json(
      { error: "productId is required" },
      { status: 400 }
    );
  }

  await removeWishlistItem(user.id, productId);

  return NextResponse.json({ success: true });
}
