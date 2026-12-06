import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lictor Convertor",
    short_name: "Lictor",
    description: "Converts euros to Lictors, and Lictors to Tyranid armies",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0910",
    theme_color: "#0b0910",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
