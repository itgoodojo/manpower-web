import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sigma Talenta Manpower",
    short_name: "Sigma Manpower",
    description:
      "Project and seasonal manpower, recruitment process outsourcing, employer of record, and business process outsourcing for companies in Indonesia.",
    lang: "en",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f4f8f6",
    theme_color: "#002881",
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
