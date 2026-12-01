import { readObject, text } from "@/lib/server/input";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { generateId, readDb, writeDb } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await readDb();
  const addresses = db.addresses.filter((a) => a.userId === user.id);
  return NextResponse.json({ addresses });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await readObject(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = text(body.name);
  const street = text(body.street);
  const city = text(body.city);
  const state = text(body.state);
  const zip = text(body.zip, 20);
  const country = text(body.country) ?? "India";
  const isDefault = body.isDefault === true;

  if (!name || !street || !city || !state || !zip) {
    return NextResponse.json({ error: "name, street, city, state, and zip are required" }, { status: 400 });
  }

  const existing = (await readDb()).addresses.filter((a) => a.userId === user.id);
  if (existing.length >= 20) {
    return NextResponse.json({ error: "Address limit reached" }, { status: 400 });
  }

  const newAddress = {
    id: generateId(),
    userId: user.id,
    name,
    street,
    city,
    state,
    zip,
    country,
    isDefault,
  };

  await writeDb((db) => {
    if (isDefault) {
      db.addresses.forEach((a) => {
        if (a.userId === user.id) a.isDefault = false;
      });
    }
    db.addresses.push(newAddress);
  });

  return NextResponse.json({ address: newAddress }, { status: 201 });
}
