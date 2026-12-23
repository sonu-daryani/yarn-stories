import { NextRequest, NextResponse } from "next/server";
import { redeemLoginCode } from "@/lib/server/login-code";
import { clientAddress, rateLimited } from "@/lib/server/rate-limit";
import { findUserById } from "@/lib/server/db";
import { setSessionCookie } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (rateLimited("login-verify", clientAddress(request), 20)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }
  let body: { challenge?: unknown; code?: unknown };
  try {
    body = (await request.json()) ?? {};
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const challenge = typeof body.challenge === "string" ? body.challenge : "";
  const code = typeof body.code === "string" ? body.code.replace(/\s/g, "") : "";

  const userId = await redeemLoginCode(challenge, code);
  const user = userId ? await findUserById(userId) : null;
  if (!user) {
    return NextResponse.json({ error: "That code is wrong or has expired." }, { status: 401 });
  }
  await setSessionCookie(user.id);
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } });
}
