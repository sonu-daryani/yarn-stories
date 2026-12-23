import { NextRequest, NextResponse } from "next/server";
import { saveOrder, type OrderCustomer } from "@/lib/server/db";
import { readObject, text } from "@/lib/server/input";
import { pendingOrderMessage, sendEmail, withImages } from "@/lib/server/mailer";
import { priceOrder } from "@/lib/server/pricing";
import { clientAddress, rateLimited } from "@/lib/server/rate-limit";
import { getCurrentUser } from "@/lib/server/session";

export const dynamic = "force-dynamic";

/** Creates or updates a pending order. Customers do not need an account. */
export async function POST(request: NextRequest) {
  if (rateLimited("orders", clientAddress(request), 30)) {
    return NextResponse.json({ error: "Too many orders. Try again later." }, { status: 429 });
  }

  const body = await readObject(request);
  const clientRef = text(body?.clientRef, 64);
  if (!body || !clientRef || clientRef.length < 16) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  const requested = rawItems.slice(0, 30).map((i) => {
    const item = (i ?? {}) as Record<string, unknown>;
    return { cuid: text(item.cuid, 64) ?? "", quantity: Number(item.quantity) };
  });
  if (
    requested.length === 0 ||
    rawItems.length > 30 ||
    requested.some((i) => !i.cuid || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 99)
  ) {
    return NextResponse.json({ error: "Your cart is empty or invalid." }, { status: 400 });
  }

  const priced = await priceOrder(requested);
  if (!priced) {
    return NextResponse.json({ error: "A product in your cart is no longer available." }, { status: 400 });
  }

  const s = (body.shipping ?? {}) as Record<string, unknown>;
  const name = text(s.name, 100);
  const email = text(s.email, 254);
  const phone = text(s.phone, 20);
  const address = text(s.address, 300);
  const city = text(s.city, 100);
  const state = text(s.state, 100);
  const zip = text(s.zip, 20);
  if (!name || !email || !phone || !address || !city || !state || !zip || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please fill in all delivery details with a valid email." }, { status: 400 });
  }
  const customer: OrderCustomer = { name, email, phone, address, city, state, zip };

  const user = await getCurrentUser();
  try {
    const order = await saveOrder({ clientRef, userId: user?.id ?? null, customer, ...priced });
    // Only a brand-new order sends mail, not each edit. The per-address limit stops
    // someone from using checkout to flood another person's inbox.
    if (order.created && !rateLimited("order-mail", email.toLowerCase(), 3, 60 * 60 * 1000)) {
      await sendEmail(
        pendingOrderMessage(await withImages({
          orderNumber: order.orderNumber,
          total: order.total,
          subtotal: priced.subtotal,
          deliveryFee: priced.deliveryFee,
          lines: priced.lines,
          customer,
        }))
      );
    }
    return NextResponse.json({ orderNumber: order.orderNumber, total: order.total, subtotal: priced.subtotal, deliveryFee: priced.deliveryFee });
  } catch {
    return NextResponse.json({ error: "Could not save the order. Please try again." }, { status: 409 });
  }
}
