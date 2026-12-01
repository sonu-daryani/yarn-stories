import type { MetadataRoute } from "next";
import { brand, SITE_DESCRIPTION } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.name,
    short_name: brand.name,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#fffaf6",
    theme_color: "#b25a5e",
    icons: [{ src: "/yarn/logo.jpg", sizes: "150x150", type: "image/jpeg" }],
  };
}
