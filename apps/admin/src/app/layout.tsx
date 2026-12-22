import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

const dm = DM_Sans({ subsets: ["latin"], variable: "--font-dm", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3000"),
  title: { default: "KS Yarn Tales Admin", template: "%s | KS Yarn Tales Admin" },
  description: "Private operations portal for KS Yarn Tales.",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#241714" };

// Every page reads cookies, and the CSP nonce only exists on dynamically rendered pages.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${dm.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
