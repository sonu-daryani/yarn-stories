import "server-only";
import { randomBytes } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Files go from the browser straight to the R2 bucket with a short-lived signed link,
// so large videos never pass through this server (Vercel caps request bodies at 4.5 MB).

export const KINDS = {
  image: { types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" }, maxBytes: 10 * 1024 * 1024 },
  video: { types: { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" }, maxBytes: 100 * 1024 * 1024 },
} as const;
export type MediaKind = keyof typeof KINDS;

type Config = { endpoint: string; bucket: string; accessKeyId: string; secretAccessKey: string; publicBase: string };

export function storageConfig(): Config | null {
  const env = process.env;
  const endpoint = env.R2_ENDPOINT;
  const bucket = env.R2_BUCKET;
  const accessKeyId = env.R2_ACCESS_KEY_ID;
  const secretAccessKey = env.R2_SECRET_ACCESS_KEY;
  const publicBase = env.R2_PUBLIC_BASE_URL;
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey || !publicBase) return null;
  return { endpoint, bucket, accessKeyId, secretAccessKey, publicBase: publicBase.replace(/\/$/, "") };
}

/** Origin of the bucket endpoint, for the page's connect-src. */
export function storageOrigin(): string | null {
  try {
    const c = storageConfig();
    return c ? new URL(c.endpoint).origin : null;
  } catch {
    return null;
  }
}

export async function signUpload(kind: MediaKind, contentType: string, size: number): Promise<{ uploadUrl: string; publicUrl: string } | { error: string }> {
  const c = storageConfig();
  if (!c) return { error: "Uploads are not set up yet. Paste a link instead." };
  const spec = KINDS[kind];
  const ext = (spec.types as Record<string, string>)[contentType];
  if (!ext) return { error: kind === "image" ? "Use a JPG, PNG, WebP or GIF image." : "Use an MP4, WebM or MOV video." };
  if (!Number.isFinite(size) || size <= 0 || size > spec.maxBytes) return { error: `That file is too large. The limit is ${spec.maxBytes / 1024 / 1024} MB.` };

  const d = new Date();
  // Random names: nothing guessable, and an upload never overwrites another file.
  const key = `admin-uploads/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${randomBytes(12).toString("hex")}.${ext}`;
  const client = new S3Client({ region: "auto", endpoint: c.endpoint, forcePathStyle: true, credentials: { accessKeyId: c.accessKeyId, secretAccessKey: c.secretAccessKey } });
  const uploadUrl = await getSignedUrl(client, new PutObjectCommand({ Bucket: c.bucket, Key: key, ContentType: contentType, ContentLength: size }), { expiresIn: 600 });
  return { uploadUrl, publicUrl: `${c.publicBase}/${key}` };
}
