// Uploads public/reels/*.mp4 to Cloudflare R2. Run with: npm run upload:reels
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { readdir, readFile } from "node:fs/promises";

const required = ["R2_ENDPOINT", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_PUBLIC_BASE_URL"];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Set these in .env.local first: ${missing.join(", ")}`);
  process.exit(1);
}

const prefix = "yarn-stories/reels";
const client = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

const files = (await readdir("public/reels")).filter((f) => f.endsWith(".mp4"));
for (const file of files) {
  await client.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET,
      Key: `${prefix}/${file}`,
      Body: await readFile(`public/reels/${file}`),
      ContentType: "video/mp4",
      CacheControl: "public, max-age=31536000",
    })
  );
  console.log(`uploaded ${prefix}/${file}`);
}

const base = `${process.env.R2_PUBLIC_BASE_URL.replace(/\/$/, "")}/${prefix}`;
console.log(`\nDone. Add this to .env.local and restart:\nNEXT_PUBLIC_REELS_BASE_URL=${base}`);
