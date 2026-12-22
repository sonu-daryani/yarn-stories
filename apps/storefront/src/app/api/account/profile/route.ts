import { readObject, text } from "@/lib/server/input";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { isDuplicate, updateUser } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await readObject(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = body.name === undefined ? undefined : text(body.name, 100);
  const email = body.email === undefined ? undefined : text(body.email, 254)?.toLowerCase();
  if (name === null || email === undefined && body.email !== undefined) {
    return NextResponse.json({ error: "Name or email is empty or too long." }, { status: 400 });
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  let updated;
  try {
    updated = await updateUser(user.id, { name: name ?? undefined, email: email && email !== user.email ? email : undefined });
  } catch (error) {
    if (isDuplicate(error)) {
      return NextResponse.json({ error: "That email is already in use." }, { status: 409 });
    }
    throw error;
  }
  if (!updated) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    user: { id: updated.id, name: updated.name, email: updated.email },
  });
}
