import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Providers } from "@/components/Providers";
import { brand, SHARE_IMAGE, SITE_DESCRIPTION, SITE_URL } from "@/lib/brand";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "KS Yarn Tales | Handmade crochet, made with love",
    template: "%s | KS Yarn Tales",
  },
  description: SITE_DESCRIPTION,
  applicationName: brand.name,
  keywords: [
    "handmade crochet",
    "crochet keychains",
    "crochet plushies",
    "crochet gifts India",
    "custom crochet orders",
    "KS Yarn Tales",
  ],
  openGraph: {
    type: "website",
    siteName: brand.name,
    locale: "en_IN",
    url: "/",
    title: "KS Yarn Tales | Handmade crochet, made with love",
    description: SITE_DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [SHARE_IMAGE.url] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffaf6" },
    { media: "(prefers-color-scheme: dark)", color: "#1a110e" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${inter.variable} ${playfair.variable} h-full scroll-smooth`}>
      <body className="min-h-full antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
