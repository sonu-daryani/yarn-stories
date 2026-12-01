import type { NextConfig } from "next";

// Allow next/image to optimise files served from the R2 public address.
const mediaHost = process.env.NEXT_PUBLIC_MEDIA_BASE_URL
  ? new URL(process.env.NEXT_PUBLIC_MEDIA_BASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      ...(mediaHost ? [{ protocol: "https" as const, hostname: mediaHost }] : []),
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cf.cjdropshipping.com" },
      { protocol: "https", hostname: "cc-west-usa.oss-us-west-1.aliyuncs.com" },
      { protocol: "https", hostname: "oss-cf.cjdropshipping.com" },
    ],
  },
};

export default nextConfig;
