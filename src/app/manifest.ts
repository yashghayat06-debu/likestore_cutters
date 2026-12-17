import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LIKEDESIGN CUTTERS — Industrial CNC & Tooling",
    short_name: "LIKEDESIGN",
    description:
      "Mobile industrial B2B & B2C storefront for CNC carbide inserts, ER collets, BT40 holders, solid carbide cutters, and metrology instruments.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#FFD400",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
