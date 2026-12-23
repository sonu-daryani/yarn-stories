import { NextResponse, type NextRequest } from "next/server";
import { can } from "@/server/permissions";
import { currentSession } from "@/server/session";
import { KINDS, signUpload, storageConfig, type MediaKind } from "@/server/storage";

export const dynamic = "force-dynamic";

// Hands a signed browser-to-bucket upload link to a signed-in editor.
export async function POST(request: NextRequest) {
  const session = await currentSession();
  if (!session || !(can(session.role, "catalog.manage") || can(session.role, "content.manage"))) {
    return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  }
  if (request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  if (!storageConfig()) return NextResponse.json({ error: "Uploads are not set up yet. Paste a link instead." }, { status: 503 });

  const body = (await request.json().catch(() => null)) as { kind?: string; contentType?: string; size?: number } | null;
  if (!body || !(body.kind && body.kind in KINDS)) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  const signed = await signUpload(body.kind as MediaKind, String(body.contentType ?? ""), Number(body.size));
  if ("error" in signed) return NextResponse.json({ error: signed.error }, { status: 400 });
  return NextResponse.json(signed);
}
