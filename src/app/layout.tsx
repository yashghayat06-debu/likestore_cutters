import type { Metadata, Viewport } from "next";
import { getBaseUrl } from "@/lib/url";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#FFD400",
};

export const metadata: Metadata = {
  metadataBase: new URL(getBaseUrl()),
  applicationName: "Likestore Cutters",
  title: {
    default:
      "Likestore Cutters — Industrial CNC Tools, Carbide Inserts & Precision Tooling",
    template: "%s | Likestore Cutters",
  },
  description:
    "Pan-India industrial B2B & B2C storefront for CNC carbide inserts, ER precision collets, BT40 tool holders, pull studs, solid carbide cutters, and metrology instruments with 18% GST invoicing.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Likestore Cutters",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#111827]">
        {children}
      </body>
    </html>
  );
}
