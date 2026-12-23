import { NextResponse } from "next/server";
import { getFooterPages } from "@/lib/server/content";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ pages: await getFooterPages() });
}
