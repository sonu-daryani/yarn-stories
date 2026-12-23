/**
 * Sends email through Resend's HTTP API. No SDK, so there is nothing to keep updated.
 * Set RESEND_API_KEY to turn sending on; without it, messages are only logged.
 */

const API_URL = "https://api.resend.com/emails";

// The sending domain has to be verified in Resend before these addresses work.
const FROM = process.env.MAIL_FROM?.trim() || "KS Yarn Tales <orders@ksyarntales.com>";
const REPLY_TO = process.env.MAIL_REPLY_TO?.trim() || "support@ksyarntales.com";
const SHOP_INBOX = process.env.SHOP_NOTIFY_EMAIL?.trim() || "admin@ksyarntales.com";

export type MailLine = { name: string; unitPrice: number; quantity: number };
export type MailOrder = {
  orderNumber: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  lines: MailLine[];
  customer: { name: string; email: string; phone: string; address: string; city: string; state: string; zip: string };
};

type Message = { to: string; subject: string; html: string; text: string; replyTo?: string };

/** Escapes text before it goes into an HTML email. Customer details are untrusted. */
export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2 });

function shell(title: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#faf6f1;font-family:Arial,Helvetica,sans-serif;color:#2b2623">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:8px;padding:28px">
<tr><td style="font-size:20px;font-weight:bold;padding-bottom:4px">KS Yarn Tales</td></tr>
<tr><td style="font-size:13px;color:#7a6f68;padding-bottom:20px">Handmade crochet</td></tr>
<tr><td style="font-size:18px;font-weight:bold;padding-bottom:12px">${esc(title)}</td></tr>
<tr><td style="font-size:15px;line-height:1.5">${body}</td></tr>
</table></td></tr></table></body></html>`;
}

function itemsTable(order: MailOrder): string {
  const rows = order.lines
    .map(
      (l) =>
        `<tr><td style="padding:6px 0">${esc(l.name)} × ${l.quantity}</td><td align="right" style="padding:6px 0">${inr.format(l.unitPrice * l.quantity)}</td></tr>`
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eee;border-bottom:1px solid #eee;margin:12px 0">
${rows}
<tr><td style="padding:6px 0;color:#7a6f68">Delivery</td><td align="right" style="padding:6px 0;color:#7a6f68">${order.deliveryFee === 0 ? "Free" : inr.format(order.deliveryFee)}</td></tr>
<tr><td style="padding:8px 0;font-weight:bold">Total</td><td align="right" style="padding:8px 0;font-weight:bold">${inr.format(order.total)}</td></tr>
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

/** Message to the customer once their order is in. */
export function customerOrderMessage(order: MailOrder): Message {
  const c = order.customer;
  const first = c.name.split(" ")[0] || "there";
  const addr = addressLines(c);
  const html = shell(
    `Thank you, ${first}. We have your order.`,
    `<p>Your order number is <strong>${esc(order.orderNumber)}</strong>.</p>
${itemsTable(order)}
<p style="margin-bottom:4px"><strong>Delivering to</strong></p>
<p style="margin-top:0">${addr.map(esc).join("<br>")}</p>
<p>Each piece is made by hand, so please allow a few days before it ships. We will email you when it is on its way.</p>
<p>Questions? Reply to this email or write to support@ksyarntales.com.</p>`
  );
  const text = `Thank you, ${first}. We have your order.\n\nOrder number: ${order.orderNumber}\n\n${itemsText(order)}\n\nDelivering to:\n${addr.join("\n")}\n\nEach piece is made by hand, so please allow a few days before it ships. We will email you when it is on its way.\n\nQuestions? Reply to this email or write to support@ksyarntales.com.`;
  return { to: c.email, subject: `Your KS Yarn Tales order ${order.orderNumber}`, html, text };
}

/** Message to the shop inbox so a new order is not missed. */
export function shopOrderMessage(order: MailOrder): Message {
  const c = order.customer;
  const addr = addressLines(c);
  const html = shell(
    `New order ${order.orderNumber}`,
    `${itemsTable(order)}
<p style="margin-bottom:4px"><strong>Customer</strong></p>
<p style="margin-top:0">${addr.map(esc).join("<br>")}<br>${esc(c.email)}</p>`
  );
  const text = `New order ${order.orderNumber}\n\n${itemsText(order)}\n\nCustomer:\n${addr.join("\n")}\n${c.email}`;
  return { to: SHOP_INBOX, subject: `New order ${order.orderNumber} (${inr.format(order.total)})`, html, text, replyTo: c.email };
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
  await Promise.all([sendEmail(customerOrderMessage(order)), sendEmail(shopOrderMessage(order))]);
}
