import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { listOrders } from "@/lib/server/db";

export const dynamic = "force-dynamic";

/** GET — list the current user's orders. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await listOrders(user.id);

  return NextResponse.json({ orders });
}

/**
 * Creating orders is turned off: the total and status came from the browser.
 * Re-enable only with server-side pricing and a verified payment.
 */
export async function POST() {
  return NextResponse.json({ error: "Not available" }, { status: 503 });
}
