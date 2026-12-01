// Uploads public/yarn and public/reels to Cloudflare R2. Run with: npm run upload:media
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const required = ["R2_ENDPOINT", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_PUBLIC_BASE_URL"];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Set these in .env.local first: ${missing.join(", ")}`);
  process.exit(1);
}

const prefix = "yarn-stories";
const folders = ["yarn", "reels"];
const types = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4" };

const client = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

const publicBase = `${process.env.R2_PUBLIC_BASE_URL.replace(/\/$/, "")}/${prefix}`;
const uploaded = [];

for (const folder of folders) {
  for (const file of await readdir(path.join("public", folder))) {
    const type = types[path.extname(file).toLowerCase()];
    if (!type) continue;
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET,
        Key: `${prefix}/${folder}/${file}`,
        Body: await readFile(path.join("public", folder, file)),
        ContentType: type,
        // Short for images so a replaced photo shows up within a day.
        CacheControl: type === "video/mp4" ? "public, max-age=31536000" : "public, max-age=86400",
      })
    );
    uploaded.push(`${folder}/${file}`);
    console.log(`uploaded ${prefix}/${folder}/${file}`);
  }
}

// Confirm each file is reachable through the public address.
const unreachable = [];
for (const file of uploaded) {
  const ok = await fetch(`${publicBase}/${file}`, { method: "HEAD" }).then((r) => r.ok, () => false);
  if (!ok) unreachable.push(file);
}

console.log(`\n${uploaded.length} files uploaded, ${uploaded.length - unreachable.length} publicly reachable.`);
if (unreachable.length) {
  console.error(`Not reachable (is public access on?):\n  ${unreachable.join("\n  ")}`);
  process.exit(1);
}
console.log(`Add this to .env.local (and to Vercel), then restart:\nNEXT_PUBLIC_MEDIA_BASE_URL=${publicBase}`);
