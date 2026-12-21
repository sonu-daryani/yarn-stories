import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

export const ogSize = { width: 1200, height: 630 };

/** Reads a photo from public/ as a data URL, which the image renderer can embed. */
export async function photo(publicPath: string): Promise<string> {
  const data = await readFile(path.join(process.cwd(), "public", publicPath));
  const mimeType = path.extname(publicPath).toLowerCase() === ".png" ? "image/png" : "image/jpeg";
  return `data:${mimeType};base64,${data.toString("base64")}`;
}

/** Share card: text on the left, one square photo on the right. */
export async function ogCard({
  image,
  eyebrow,
  title,
  footer,
}: {
  image: string;
  eyebrow: string;
  title: string;
  footer: string;
}) {
  const [logo, main] = await Promise.all([photo("yarn/mark-dark.png"), photo(image)]);
  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: 64, background: "#fbf1ea", color: "#4a2f27" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", width: 540 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={logo} width={96} height={96} style={{ borderRadius: 48 }} />
            <div style={{ display: "flex", fontSize: 34 }}>Yarn Stories</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, color: "#b25a5e" }}>{eyebrow.toUpperCase()}</div>
            <div style={{ display: "flex", fontSize: 60, lineHeight: 1.15 }}>{title}</div>
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#94464b" }}>{footer}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={main} width={500} height={500} style={{ borderRadius: 36, objectFit: "cover" }} />
      </div>
    ),
    ogSize
  );
  // WhatsApp and others skip large previews, so serve a compressed JPEG.
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
