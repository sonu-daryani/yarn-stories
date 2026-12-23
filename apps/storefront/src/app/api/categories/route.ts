import { NextResponse } from "next/server";
import { getCategories } from "@/lib/server/content";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ categories: await getCategories() });
}
