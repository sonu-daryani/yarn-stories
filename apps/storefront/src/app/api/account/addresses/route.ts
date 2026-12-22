import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { createAddress, listAddresses } from "@/lib/server/db";
import { readObject, text } from "@/lib/server/input";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ addresses: await listAddresses(user.id) });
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

  if (!name || !street || !city || !state || !zip) {
    return NextResponse.json({ error: "name, street, city, state, and zip are required" }, { status: 400 });
  }

  if ((await listAddresses(user.id)).length >= 20) {
    return NextResponse.json({ error: "Address limit reached" }, { status: 400 });
  }

  const address = await createAddress(user.id, { name, street, city, state, zip, country, isDefault: body.isDefault === true });
  return NextResponse.json({ address }, { status: 201 });
}
