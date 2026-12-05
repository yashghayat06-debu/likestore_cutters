import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LIKESTORE CUTTERS — Industrial CNC & Tooling",
    short_name: "LIKESTORE",
    description:
      "Mobile industrial B2B & B2C storefront for CNC carbide inserts, ER collets, BT40 holders, solid carbide cutters, and metrology instruments.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0F2942",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
