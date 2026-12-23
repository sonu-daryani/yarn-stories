import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/lib/server/content";

export const dynamic = "force-dynamic";

// The catalogue is managed in the admin portal. The path keeps its old name so
// installed pages and bookmarks keep working.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const size = Math.min(100, Math.max(1, Number(searchParams.get("size") ?? "24") || 24));
  const keyword = (searchParams.get("keyword") ?? "").trim().toLowerCase();

  let products = await getProducts();
  if (keyword) products = products.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(keyword));
  return NextResponse.json({
    source: "static",
    products: products.slice(0, size),
    total: products.length,
    page: 1,
    configured: false,
  });
}
