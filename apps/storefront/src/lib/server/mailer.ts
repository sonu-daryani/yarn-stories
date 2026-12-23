/**
 * Sends email through Resend's HTTP API. No SDK, so there is nothing to keep updated.
 * Set RESEND_API_KEY to turn sending on; without it, messages are only logged.
 */
import { SITE_URL } from "@/lib/brand";
import { getProducts } from "./content";
import { button, codeBoxes, emailLayout, esc, panel, tracker } from "./email-layout";

const API_URL = "https://api.resend.com/emails";

// The sending domain has to be verified in Resend before these addresses work.
const FROM = process.env.MAIL_FROM?.trim() || "KS Yarn Tales <orders@ksyarntales.com>";
const REPLY_TO = process.env.MAIL_REPLY_TO?.trim() || "support@ksyarntales.com";
const SHOP_INBOX = process.env.SHOP_NOTIFY_EMAIL?.trim() || "admin@ksyarntales.com";

export { esc };

export type MailLine = { name: string; unitPrice: number; quantity: number; cuid?: string; image?: string };
export type MailOrder = {
  orderNumber: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  lines: MailLine[];
  customer: { name: string; email: string; phone: string; address: string; city: string; state: string; zip: string };
};

type Message = { to: string; subject: string; html: string; text: string; replyTo?: string };

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
const INK = "#4a2f27";
const MUTED = "#80665d";
const LINE = "#efe3da";
const SANS = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/** Adds a photo to each line so the order table can show thumbnails. A missing photo is fine. */
export async function withImages(order: MailOrder): Promise<MailOrder> {
  try {
    const products = await getProducts();
    const lines = order.lines.map((l) => {
      const hit = products.find((p) => p.cuid === l.cuid);
      const img = hit?.image;
      return { ...l, image: img ? (img.startsWith("/") ? `${SITE_URL}${img}` : img) : undefined };
    });
    return { ...order, lines };
  } catch {
    return order;
  }
}

function itemsTable(order: MailOrder): string {
  const rows = order.lines
    .map((l) => {
      const thumb = l.image
        ? `<img src="${esc(l.image)}" width="56" height="56" alt="" style="display:block;width:56px;height:56px;object-fit:cover;border-radius:10px;border:1px solid ${LINE}">`
        : "";
      return `<tr>
<td width="68" valign="middle" style="padding:10px 0">${thumb}</td>
<td valign="middle" style="padding:10px 8px;font:600 14px/1.4 ${SANS}">${esc(l.name)}<div class="muted" style="font:400 13px ${SANS};color:${MUTED};padding-top:2px">Qty ${l.quantity} &middot; ${inr.format(l.unitPrice)} each</div></td>
<td valign="middle" align="right" style="padding:10px 0;font:600 14px ${SANS};white-space:nowrap">${inr.format(l.unitPrice * l.quantity)}</td></tr>
<tr><td colspan="3" class="hair" style="border-top:1px solid ${LINE};font-size:0;line-height:0;height:1px">&nbsp;</td></tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0 4px">
${rows}
<tr><td colspan="2" class="muted" style="padding:10px 0 2px;font:400 14px ${SANS};color:${MUTED}">Subtotal</td><td align="right" style="padding:10px 0 2px;font:400 14px ${SANS}">${inr.format(order.subtotal)}</td></tr>
<tr><td colspan="2" class="muted" style="padding:2px 0;font:400 14px ${SANS};color:${MUTED}">Delivery</td><td align="right" style="padding:2px 0;font:400 14px ${SANS}">${order.deliveryFee === 0 ? "Free" : inr.format(order.deliveryFee)}</td></tr>
<tr><td colspan="2" style="padding:10px 0 0;font:700 17px ${SANS}">Total</td><td align="right" style="padding:10px 0 0;font:700 17px ${SANS};color:#b25a5e">${inr.format(order.total)}</td></tr>
</table>`;
}

function itemsText(order: MailOrder): string {
  const rows = order.lines.map((l) => `- ${l.name} x ${l.quantity}: ${inr.format(l.unitPrice * l.quantity)}`);
  rows.push(`Delivery: ${order.deliveryFee === 0 ? "Free" : inr.format(order.deliveryFee)}`);
  rows.push(`Total: ${inr.format(order.total)}`);
  return rows.join("\n");
}

function addressLines(c: MailOrder["customer"]): string[] {
  return [c.name, c.address, `${c.city}, ${c.state} ${c.zip}`, `Phone: ${c.phone}`];
}

const addressPanel = (label: string, lines: string[]) =>
  panel(`<div style="font:700 11px ${SANS};letter-spacing:1.5px;text-transform:uppercase;color:#b25a5e;padding-bottom:6px">${esc(label)}</div>${lines.map(esc).join("<br>")}`);

const ordersUrl = `${SITE_URL}/account`;

/** Message to the customer once their order is paid. */
export function customerOrderMessage(order: MailOrder): Message {
  const c = order.customer;
  const first = c.name.split(" ")[0] || "there";
  const addr = addressLines(c);
  const html = emailLayout({
    preheader: `Order ${order.orderNumber} is confirmed. Total ${inr.format(order.total)}.`,
    eyebrow: "Order confirmed",
    title: `Thank you, ${first}. We have your order.`,
    body: `<p style="margin:0 0 4px">Order number <strong>${esc(order.orderNumber)}</strong></p>
${tracker(2)}
${itemsTable(order)}
${addressPanel("Delivering to", addr)}
<p style="margin:16px 0 18px">Each piece is made by hand, so please allow a few days before it ships. We will email you when it is on its way.</p>
${button({ label: "View my orders", url: ordersUrl })}${button({ label: "Keep shopping", url: `${SITE_URL}/shop` }, "ghost")}`,
  });
  const text = `Thank you, ${first}. We have your order.\n\nOrder number: ${order.orderNumber}\n\n${itemsText(order)}\n\nDelivering to:\n${addr.join("\n")}\n\nEach piece is made by hand, so please allow a few days before it ships. We will email you when it is on its way.\n\nYour orders: ${ordersUrl}\nQuestions? Reply to this email or write to support@ksyarntales.com.`;
  return { to: c.email, subject: `Your KS Yarn Tales order ${order.orderNumber}`, html, text };
}

/** Message to the shop inbox so a new order is not missed. */
export function shopOrderMessage(order: MailOrder): Message {
  const c = order.customer;
  const addr = addressLines(c);
  const html = emailLayout({
    preheader: `${c.name} paid ${inr.format(order.total)} for ${order.lines.length} item${order.lines.length === 1 ? "" : "s"}.`,
    eyebrow: "New paid order",
    title: `Order ${order.orderNumber}`,
    body: `${itemsTable(order)}
${addressPanel("Customer", [...addr, c.email])}
${button({ label: "Reply to customer", url: `mailto:${c.email}` })}${button({ label: "Open admin", url: "https://admin.ksyarntales.com" }, "ghost")}`,
    contact: false,
    reason: "This is an internal alert for the shop inbox.",
  });
  const text = `New order ${order.orderNumber}\n\n${itemsText(order)}\n\nCustomer:\n${addr.join("\n")}\n${c.email}`;
  return { to: SHOP_INBOX, subject: `New order ${order.orderNumber} (${inr.format(order.total)})`, html, text, replyTo: c.email };
}

/** Sent when the order is saved but not paid yet. */
export function pendingOrderMessage(order: MailOrder): Message {
  const c = order.customer;
  const first = c.name.split(" ")[0] || "there";
  const addr = addressLines(c);
  const html = emailLayout({
    preheader: `Order ${order.orderNumber} is saved. It is confirmed once payment goes through.`,
    eyebrow: "Waiting for payment",
    title: `Almost there, ${first}.`,
    body: `<p style="margin:0 0 4px">We saved your order <strong>${esc(order.orderNumber)}</strong>, but we have not received payment yet. It is not confirmed until payment goes through.</p>
${tracker(1)}
${itemsTable(order)}
${addressPanel("Delivering to", addr)}
<p style="margin:16px 0 18px">If you were interrupted, go back to checkout to finish paying. Having trouble with payment? Reply to this email and we will help.</p>
${button({ label: "Finish my order", url: `${SITE_URL}/checkout` })}`,
    reason: "You are getting this because an order was started with this email address.",
  });
  const text = `Almost there, ${first}.\n\nWe saved your order ${order.orderNumber}, but we have not received payment yet. It is not confirmed until payment goes through.\n\n${itemsText(order)}\n\nDelivering to:\n${addr.join("\n")}\n\nFinish your order: ${SITE_URL}/checkout\nHaving trouble with payment? Reply to this email or write to support@ksyarntales.com.`;
  return { to: c.email, subject: `Your order ${order.orderNumber} is waiting for payment`, html, text };
}

export type ContactRequest = { name: string; email: string; message: string };

/** Automatic reply to someone who used the contact form. */
export function contactReceiptMessage(req: ContactRequest): Message {
  const first = req.name.split(" ")[0] || "there";
  const html = emailLayout({
    preheader: "Thanks for writing. We usually reply within a day.",
    eyebrow: "Message received",
    title: `Hi ${first}, we got your message.`,
    body: `<p style="margin:0">Thank you for writing to KS Yarn Tales. We usually reply within a day.</p>
${panel(`<div style="font:700 11px ${SANS};letter-spacing:1.5px;text-transform:uppercase;color:#b25a5e;padding-bottom:6px">Your message</div><div style="white-space:pre-wrap">${esc(req.message)}</div>`)}
<p style="margin:0 0 18px">You can reply to this email to add more details. While you wait, have a look at what is new in the shop.</p>
${button({ label: "Browse the shop", url: `${SITE_URL}/shop` })}`,
    reason: "You are getting this because this address was used on our contact form.",
  });
  const text = `Hi ${first}, we got your message.\n\nThank you for writing to KS Yarn Tales. We usually reply within a day.\n\nYour message:\n${req.message}\n\nYou can reply to this email to add more details.`;
  return { to: req.email, subject: "We got your message", html, text };
}

/** The same contact form message, for the shop inbox. Replying goes straight to the customer. */
export function contactNoticeMessage(req: ContactRequest): Message {
  const html = emailLayout({
    preheader: `${req.name}: ${req.message.slice(0, 90)}`,
    eyebrow: "Contact form",
    title: `Message from ${req.name}`,
    body: `<p style="margin:0">${esc(req.name)} &lt;<a href="mailto:${esc(req.email)}" style="color:#b25a5e">${esc(req.email)}</a>&gt;</p>
${panel(`<div style="white-space:pre-wrap">${esc(req.message)}</div>`)}
${button({ label: "Reply", url: `mailto:${req.email}` })}`,
    contact: false,
    reason: "This is an internal alert for the shop inbox.",
  });
  const text = `New message from the contact form\n\n${req.name} (${req.email})\n\n${req.message}`;
  return { to: SHOP_INBOX, subject: `Contact form: ${req.name}`, html, text, replyTo: req.email };
}

/** One-time code for signing in. */
export function loginCodeMessage(input: { name: string; email: string; code: string; minutes: number }): Message {
  const first = input.name.split(" ")[0] || "there";
  const html = emailLayout({
    preheader: `Your sign-in code is ${input.code}. It expires in ${input.minutes} minutes.`,
    eyebrow: "Sign-in code",
    title: `Hi ${first}, here is your code.`,
    body: `<p style="margin:0">Enter this code to finish signing in:</p>
${codeBoxes(input.code)}
<p style="margin:0 0 6px">It works once and expires in ${input.minutes} minutes.</p>
<p class="muted" style="margin:0;font-size:13px;color:#80665d">If you did not try to sign in, ignore this email and think about changing your password. We will never ask you for this code.</p>`,
    contact: false,
    reason: "You are getting this because someone entered your password on KS Yarn Tales.",
  });
  const text = `Hi ${first}, use this code to finish signing in: ${input.code}\n\nIt works once and expires in ${input.minutes} minutes. If you did not try to sign in, you can ignore this email, and you may want to change your password.`;
  return { to: input.email, subject: `${input.code} is your KS Yarn Tales sign-in code`, html, text };
}

/** Sends one message. Returns false instead of throwing, so an email problem never blocks an order. */
export async function sendEmail(message: Message): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    console.warn(`[mail] RESEND_API_KEY is not set; not sending "${message.subject}"`);
    return false;
  }
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [message.to],
        reply_to: message.replyTo ?? REPLY_TO,
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`[mail] Resend rejected "${message.subject}": ${res.status} ${(await res.text()).slice(0, 300)}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[mail] send failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

/** Customer confirmation plus the shop alert. */
export async function sendOrderEmails(order: MailOrder): Promise<void> {
  const full = await withImages(order);
  await Promise.all([sendEmail(customerOrderMessage(full)), sendEmail(shopOrderMessage(full))]);
}
