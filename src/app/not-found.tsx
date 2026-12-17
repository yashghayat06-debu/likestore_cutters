import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Page Not Found",
  description:
    "The requested tooling page or SKU could not be found on Likedesign Cutters. Browse our complete CNC tooling catalog or search by ISO code.",
  noIndex: true,
  follow: true,
});

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 rounded-full bg-[#FEF3C7] p-3 text-[#92400E]">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">
        Page Not Found (404)
      </h1>
      <p className="mt-2 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
        The product SKU, category, or page you requested is unavailable or may
        have moved. Explore our industrial CNC catalog or search by ISO code.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs">
        <Link
          href="/collections/all"
          className="rounded-md bg-[#0F2942] px-4 py-2 font-semibold text-white hover:bg-[#16324F]"
        >
          Browse Tooling Catalog
        </Link>
        <Link
          href="/search"
          className="rounded-md border border-[#E5E7EB] bg-white px-4 py-2 font-semibold text-[#111827] hover:bg-[#F9FAFB]"
        >
          Search by SKU / ISO
        </Link>
        <Link
          href="/"
          className="rounded-md border border-[#E5E7EB] bg-white px-4 py-2 font-semibold text-[#111827] hover:bg-[#F9FAFB]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
