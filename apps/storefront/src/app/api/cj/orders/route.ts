import { NextResponse } from "next/server";

/**
 * Turned off: anyone could place supplier orders without signing in or paying.
 * The earlier version is in git history.
 */
export async function POST() {
  return NextResponse.json({ error: "Not available" }, { status: 503 });
}
