import "server-only";

type Message = { to: string; subject: string; html: string; text: string; replyTo?: string };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const FROM = () => process.env.MAIL_FROM || "KS Yarn Tales <admin@ksyarntales.com>";

export const mailConfigured = () => Boolean(process.env.RESEND_API_KEY);

/** Sends through Resend. Returns false instead of throwing, so a mail problem never blocks the action. */
export async function sendEmail(message: Message): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn(`[mail] RESEND_API_KEY is not set; not sending "${message.subject}"`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM(),
        to: [message.to],
        reply_to: message.replyTo,
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`[mail] Resend returned ${res.status} for "${message.subject}"`);
    return res.ok;
  } catch (err) {
    console.error("[mail] send failed", err instanceof Error ? err.message : err);
    return false;
  }
}

// Same look as the storefront mails (apps/storefront/src/lib/server/email-layout.ts).
const SITE = (process.env.STOREFRONT_URL || "https://ksyarntales.com").replace(/\/$/, "");
const SANS = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";

export function inviteMessage(input: { email: string; role: string; link: string; hours: number; invitedBy: string }): Message {
  const role = input.role.toLowerCase().replace(/_/g, " ");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>You are invited</title>
<style>
a{text-decoration:none}.btn:hover{background:#94464b !important}.logo-light{display:none;max-height:0;overflow:hidden;mso-hide:all}
@media (max-width:620px){.wrap{padding:12px 8px !important}.pad{padding-left:22px !important;padding-right:22px !important}}
@media (prefers-color-scheme:dark){body,.page{background:#1f1512 !important}.card{background:#2b1d19 !important}.t,td,p,h1,strong{color:#f3e6df !important}.muted{color:#bda39a !important}.panel{background:#35251f !important;border-color:#4d372f !important}.logo-dark{display:none !important}.logo-light{display:block !important;max-height:none !important}.btn a{color:#fff !important}}
</style></head>
<body class="page" style="margin:0;background:#f7efe9">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">${esc(input.invitedBy)} invited you as ${esc(role)}. The link expires in ${input.hours} hours.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="page" style="background:#f7efe9"><tr><td align="center" class="wrap" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" class="card" style="width:100%;max-width:600px;background:#fff;border-radius:20px;overflow:hidden">
<tr><td style="height:6px;background:#b25a5e;line-height:6px;font-size:0">&nbsp;</td></tr>
<tr><td align="center" class="pad" style="padding:30px 36px 6px">
<img class="logo-dark" src="${SITE}/yarn/wordmark-dark.png" width="190" alt="KS Yarn Tales" style="display:block;width:190px;max-width:100%;height:auto;border:0">
<img class="logo-light" src="${SITE}/yarn/wordmark-light.png" width="190" alt="" style="width:190px;max-width:100%;height:auto;border:0"></td></tr>
<tr><td class="pad" style="padding:22px 36px 0"><div style="font:700 11px ${SANS};letter-spacing:2px;text-transform:uppercase;color:#b25a5e">Admin invite</div>
<h1 class="t" style="margin:8px 0 0;font:700 28px/1.2 ${SERIF};color:#4a2f27">Join the KS Yarn Tales team.</h1></td></tr>
<tr><td class="pad t" style="padding:14px 36px 8px;font:400 15px/1.65 ${SANS};color:#4a2f27">
<p style="margin:0 0 16px">${esc(input.invitedBy)} invited you to the admin portal as <strong>${esc(role)}</strong>. You will choose a password and add an authenticator app.</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td class="btn" style="background:#b25a5e;border-radius:999px">
<a href="${esc(input.link)}" style="display:inline-block;padding:13px 28px;font:600 15px ${SANS};color:#fff;border-radius:999px">Set up my account</a></td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0"><tr><td class="panel muted" style="background:#fbf4ef;border:1px solid #efe3da;border-radius:12px;padding:14px 16px;font:400 13px/1.6 ${SANS};color:#80665d">
The link works once and expires in ${input.hours} hours. If you were not expecting this, ignore this email.<br>
<span style="word-break:break-all">${esc(input.link)}</span></td></tr></table></td></tr>
<tr><td style="border-top:1px solid #efe3da;padding:20px 36px 28px" align="center"><div class="muted" style="font:400 12px/1.6 ${SANS};color:#80665d">KS Yarn Tales &middot; Handmade with love &middot; India<br>You are getting this because someone invited this address to the admin portal.</div></td></tr>
</table></td></tr></table></body></html>`;
  const text = `${input.invitedBy} invited you to the KS Yarn Tales admin portal as ${role}.\n\nSet up your account: ${input.link}\n\nYou will choose a password and add an authenticator app. The link works once and expires in ${input.hours} hours. If you were not expecting this, ignore this email.`;
  return { to: input.email, subject: "You are invited to the KS Yarn Tales admin", html, text };
}
