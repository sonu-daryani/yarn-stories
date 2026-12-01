import { clientAddress, rateLimited } from "@/lib/server/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import {
  generateId,
  hashPassword,
  readDb,
  seedUserDemoData,
  writeDb,
} from "@/lib/server/db";
import { setSessionCookie } from "@/lib/server/session";

export const dynamic = "force-dynamic";

type Body = {
  name?: string;
  email?: string;
  password?: string;
};

export async function POST(request: NextRequest) {
  if (rateLimited("register", clientAddress(request), 5)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  let body: Body;
  try {
    body = ((await request.json()) ?? {}) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const name = typeof body?.name === "string" ? body.name.trim() : email.split("@")[0];
  if (email.length > 254 || password.length > 200 || name.length > 100) {
    return NextResponse.json({ error: "One of the fields is too long." }, { status: 400 });
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  const common = /^(.)\1+$|^(password|12345678|123456789|1234567890|qwerty123|iloveyou)\d*$/i;
  if (password.length < 8 || common.test(password)) {
    return NextResponse.json(
      { error: "Use at least 8 characters and avoid common passwords." },
      { status: 400 }
    );
  }
  if (!name) {
    return NextResponse.json(
      { error: "Name is required." },
      { status: 400 }
    );
  }

  const db = await readDb();
  if (db.users.some((u) => u.email === email)) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const user = {
    id: generateId(),
    name,
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  await writeDb((d) => {
    d.users.push(user);
  });

  await seedUserDemoData(user.id);
  await setSessionCookie(user.id);

  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email },
  });
}
