import { NextRequest, NextResponse } from "next/server";
import { contactNoticeMessage, contactReceiptMessage, sendEmail } from "@/lib/server/mailer";
import { readObject, text } from "@/lib/server/input";
import { clientAddress, rateLimited } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

/** Contact form: one email to the shop, one automatic reply to the sender. */
export async function POST(request: NextRequest) {
  if (rateLimited("contact", clientAddress(request), 5)) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }

  const body = await readObject(request);
  // A hidden field real visitors never fill in. Bots do; pretend it worked.
  if (body && typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = text(body?.name, 100);
  const email = text(body?.email, 254);
  const message = text(body?.message, 2000);
  if (!name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
    return NextResponse.json({ error: "Please enter your name, a valid email and a message." }, { status: 400 });
  }

  const req = { name, email, message };
  const delivered = await sendEmail(contactNoticeMessage(req));
  if (!delivered) {
    return NextResponse.json(
      { error: "We could not send your message. Please email support@ksyarntales.com instead." },
      { status: 503 }
    );
  }
  // The auto-reply goes to whatever address was typed, so it is limited per address.
  if (!rateLimited("contact-reply", email.toLowerCase(), 3, 60 * 60 * 1000)) {
    await sendEmail(contactReceiptMessage(req));
  }
  return NextResponse.json({ ok: true });
}
