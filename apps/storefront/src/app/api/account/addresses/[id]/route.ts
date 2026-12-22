import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { deleteAddress, updateAddress } from "@/lib/server/db";
import { readObject, text } from "@/lib/server/input";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await readObject(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Only these fields can change; id and owner never do.
  const address = await updateAddress(id, user.id, {
    name: text(body.name) ?? undefined,
    street: text(body.street) ?? undefined,
    city: text(body.city) ?? undefined,
    state: text(body.state) ?? undefined,
    zip: text(body.zip, 20) ?? undefined,
    country: text(body.country) ?? undefined,
    isDefault: typeof body.isDefault === "boolean" ? body.isDefault : undefined,
  });
  if (!address) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ address });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await deleteAddress(id, user.id);
  return NextResponse.json({ ok: true });
}
