import { clientAddress, rateLimited } from "@/lib/server/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/server/session";
import { codeMinutes, issueLoginCode, loginCodesEnabled } from "@/lib/server/login-code";
import { loginCodeMessage, sendEmail } from "@/lib/server/mailer";
import { setSessionCookie } from "@/lib/server/session";

export const dynamic = "force-dynamic";

type Body = { email?: string; password?: string };

export async function POST(request: NextRequest) {
  if (rateLimited("login", clientAddress(request), 10)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  let body: Body;
  try {
    body = ((await request.json()) ?? {}) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password || email.length > 254 || password.length > 200) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  if (rateLimited("login-account", email.toLowerCase(), 20)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const user = await authenticate(email, password);
  if (!user) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  if (loginCodesEnabled()) {
    // Password was right; the session starts only after the emailed code is entered.
    if (rateLimited("login-code-mail", user.id, 5, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "Too many codes requested. Try again later." }, { status: 429 });
    }
    const { id, code } = await issueLoginCode(user.id);
    const sent = await sendEmail(loginCodeMessage({ name: user.name, email: user.email, code, minutes: codeMinutes }));
    if (!sent) {
      return NextResponse.json({ error: "We could not send your sign-in code. Please try again." }, { status: 503 });
    }
    return NextResponse.json({ needsCode: true, challenge: id, email: user.email });
  }

  await setSessionCookie(user.id);

  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email },
  });
}
