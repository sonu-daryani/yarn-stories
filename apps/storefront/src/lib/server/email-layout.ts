import { brand, SITE_URL, whatsappUrl } from "@/lib/brand";

/** Escapes text before it goes into an HTML email. Customer details are untrusted. */
export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Same palette as the site (globals.css), so a mail looks like the shop.
const C = {
  ink: "#4a2f27",
  primary: "#b25a5e",
  primaryDark: "#94464b",
  muted: "#80665d",
  page: "#f7efe9",
  card: "#ffffff",
  line: "#efe3da",
  tint: "#fbf4ef",
};
const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

// Both wordmarks are already served by the site. The light one is for dark mode.
const LOGO_DARK = `${SITE_URL}/yarn/wordmark-dark.png`;
const LOGO_LIGHT = `${SITE_URL}/yarn/wordmark-light.png`;

export type Cta = { label: string; url: string };

/** A button that survives Outlook: a padded table cell with the link inside. */
export function button(cta: Cta, kind: "primary" | "ghost" = "primary"): string {
  const bg = kind === "primary" ? C.primary : "transparent";
  const color = kind === "primary" ? "#ffffff" : C.primary;
  const border = kind === "primary" ? C.primary : C.primary;
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-table;margin:4px 8px 4px 0"><tr>
<td class="btn-${kind}" style="background:${bg};border:1.5px solid ${border};border-radius:999px">
<a href="${esc(cta.url)}" style="display:inline-block;padding:13px 26px;font:600 15px ${SANS};color:${color};text-decoration:none;border-radius:999px">${esc(cta.label)}</a>
</td></tr></table>`;
}

/** Progress strip for an order. `done` counts the steps already finished. */
export function tracker(done: number): string {
  const steps = ["Placed", "Paid", "Packed", "Shipped"];
  const cells = steps
    .map((label, i) => {
      const reached = i < done;
      const current = i === done;
      const dot = reached ? C.primary : current ? C.card : C.line;
      const ring = reached || current ? C.primary : C.line;
      const mark = reached ? "&#10003;" : String(i + 1);
      const markColor = reached ? "#ffffff" : current ? C.primary : C.muted;
      const text = reached || current ? C.ink : C.muted;
      return `<td align="center" width="25%" style="padding:0 2px">
<div class="dot" style="width:30px;height:30px;line-height:27px;margin:0 auto;border-radius:50%;background:${dot};border:2px solid ${ring};font:700 13px ${SANS};color:${markColor};text-align:center">${mark}</div>
<div class="${reached || current ? "t" : "muted"}" style="font:${current ? 700 : 500} 12px ${SANS};color:${text};padding-top:6px">${label}</div></td>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 6px"><tr>${cells}</tr></table>`;
}

/** A soft panel for details like an address or a quoted message. */
export function panel(inner: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0"><tr>
<td class="panel" style="background:${C.tint};border:1px solid ${C.line};border-radius:12px;padding:16px 18px;font:400 14px/1.6 ${SANS};color:${C.ink}">${inner}</td></tr></table>`;
}

/** One digit per box, easy to read and to copy from a phone. */
export function codeBoxes(code: string): string {
  const cells = code
    .split("")
    .map(
      (d) =>
        `<td class="code-box" style="width:44px;height:56px;background:${C.tint};border:1.5px solid ${C.line};border-radius:10px;text-align:center;font:700 28px ${SERIF};color:${C.ink}">${esc(d)}</td><td style="width:6px"></td>`
    )
    .join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0"><tr>${cells}</tr></table>`;
}

type Layout = {
  /** Grey preview line some inboxes show beside the subject. */
  preheader: string;
  /** Small label above the title, e.g. "Order confirmed". */
  eyebrow: string;
  title: string;
  body: string;
  /** Show the shop contact buttons at the bottom. Off for internal mail. */
  contact?: boolean;
  /** Why the reader is getting this, for the footer. */
  reason?: string;
};

export function emailLayout(l: Layout): string {
  const quick = l.contact === false ? "" : `
<tr><td style="padding:0 36px 28px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td class="panel" style="background:${C.tint};border:1px solid ${C.line};border-radius:12px;padding:16px 18px;font:400 14px/1.6 ${SANS};color:${C.ink}">
<strong style="font-weight:700">Need a hand?</strong> Message us on <a href="${esc(whatsappUrl("Hi KS Yarn Tales, I need help with my order."))}" style="color:${C.primary};font-weight:600">WhatsApp</a> or reply to this email. We usually answer within a day.
</td></tr></table></td></tr>`;

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<title>${esc(l.title)}</title>
<style>
  a { text-decoration: none; }
  .btn-primary:hover { background: ${C.primaryDark} !important; }
  .btn-ghost:hover { background: ${C.tint} !important; }
  .logo-light { display: none; max-height: 0; overflow: hidden; mso-hide: all; }
  @media (max-width: 620px) {
    .wrap { padding: 12px 8px !important; }
    .pad { padding-left: 22px !important; padding-right: 22px !important; }
    .title { font-size: 25px !important; }
  }
  @media (prefers-color-scheme: dark) {
    body, .page { background: #1f1512 !important; }
    .card { background: #2b1d19 !important; }
    .t, .title, p, td, strong { color: #f3e6df !important; }
    .muted { color: #bda39a !important; }
    .panel, .code-box { background: #35251f !important; border-color: #4d372f !important; }
    .hair { border-color: #4d372f !important; }
    .logo-dark { display: none !important; }
    .logo-light { display: block !important; max-height: none !important; }
    a { color: #e29a9e !important; }
    .btn-primary a { color: #ffffff !important; }
    .dot { border-color: #b25a5e !important; }
  }
</style></head>
<body class="page" style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all">${esc(l.preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="page" style="background:${C.page}"><tr><td align="center" class="wrap" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" class="card" style="width:100%;max-width:600px;background:${C.card};border-radius:20px;overflow:hidden">
<tr><td style="height:6px;background:${C.primary};line-height:6px;font-size:0">&nbsp;</td></tr>
<tr><td align="center" class="pad" style="padding:30px 36px 6px">
<a href="${SITE_URL}"><img class="logo-dark" src="${LOGO_DARK}" width="190" alt="${esc(brand.name)}" style="display:block;width:190px;max-width:100%;height:auto;border:0"></a>
<a href="${SITE_URL}"><img class="logo-light" src="${LOGO_LIGHT}" width="190" alt="" style="width:190px;max-width:100%;height:auto;border:0"></a>
</td></tr>
<tr><td class="pad" style="padding:22px 36px 0">
<div style="font:700 11px ${SANS};letter-spacing:2px;text-transform:uppercase;color:${C.primary}">${esc(l.eyebrow)}</div>
<h1 class="title t" style="margin:8px 0 0;font:700 30px/1.2 ${SERIF};color:${C.ink}">${esc(l.title)}</h1>
</td></tr>
<tr><td class="pad t" style="padding:14px 36px 26px;font:400 15px/1.65 ${SANS};color:${C.ink}">${l.body}</td></tr>${quick}
<tr><td class="hair" style="border-top:1px solid ${C.line};padding:22px 36px 30px" align="center">
<div class="muted" style="font:400 13px/1.6 ${SANS};color:${C.muted}">
<a href="${esc(brand.instagramUrl)}" style="color:${C.primary};font-weight:600">Instagram</a> &nbsp;&middot;&nbsp;
<a href="${esc(whatsappUrl("Hi KS Yarn Tales"))}" style="color:${C.primary};font-weight:600">WhatsApp</a> &nbsp;&middot;&nbsp;
<a href="${SITE_URL}/shop" style="color:${C.primary};font-weight:600">Shop</a> &nbsp;&middot;&nbsp;
<a href="mailto:support@ksyarntales.com" style="color:${C.primary};font-weight:600">support@ksyarntales.com</a>
</div>
<div class="muted" style="font:400 12px/1.6 ${SANS};color:${C.muted};padding-top:12px">${esc(brand.name)} &middot; ${esc(brand.tagline)} &middot; India<br>${esc(l.reason ?? "You are getting this email because of activity on your KS Yarn Tales account or order.")}</div>
</td></tr>
</table></td></tr></table></body></html>`;
}
