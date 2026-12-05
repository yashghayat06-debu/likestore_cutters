import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0F2942",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"
  ),
  applicationName: "LIKESTORE CUTTERS",
  title: {
    default: "Jaibros | HMRPL — Industrial CNC Tools, Carbide Inserts & Precision Tooling",
    template: "%s | Jaibros Industrial Tooling",
  },
  description:
    "Pan-India industrial B2B & B2C storefront for CNC carbide inserts, ER precision collets, BT40 tool holders, pull studs, solid carbide cutters, and metrology instruments with GST invoicing.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "LIKESTORE CUTTERS",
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
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#111827]">
        {children}
      </body>
    </html>
  );
}
