import { NextResponse } from "next/server";

/**
 * Turned off: it charged whatever amount the browser sent.
 * Before re-enabling, work out the total on the server from the product list.
 * The earlier version is in git history.
 */
export async function POST() {
  return NextResponse.json({ error: "Not available" }, { status: 503 });
}
