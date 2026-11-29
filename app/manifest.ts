import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} — ${SITE.tagline}`,
    short_name: SITE.name,
    description: SITE.description,
    start_url: "/",
    display: "standalone",
    background_color: "#050a14",
    theme_color: "#0F2C4C",
    icons: [
      {
        src: "/icon-192x192.png", // Anda perlu menyiapkan gambar ini di folder public
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png", // Anda perlu menyiapkan gambar ini di folder public
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}