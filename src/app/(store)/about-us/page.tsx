import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Award, Factory, ShieldCheck, Wrench } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getAllBrands } from "@/lib/catalog";
import { buildBreadcrumbJsonLd, buildSeoMetadata, toAbsoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildSeoMetadata({
  title: "About Likestore Cutters — Industrial CNC Tooling Supplier",
  description:
    "Likestore Cutters Industrial Tooling Pvt. Ltd. supplies ISO carbide inserts, DIN6499B ER collets, BT-40 holders, solid carbide cutters, and Insize metrology across India from New Delhi with 18% GST invoicing.",
  canonicalPath: "/about-us",
  keywords: [
    "Likestore Cutters New Delhi",
    "Okhla CNC tooling supplier",
    "Chawri Bazar cutting tools",
    "industrial B2B GST tooling India",
  ],
});

export default async function AboutUsPage() {
  const brands = await getAllBrands();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about-us" },
  ]);

  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Likestore Cutters Industrial Tooling",
    url: toAbsoluteUrl("/about-us"),
  };

  return (
    <div className="bg-[#F9FAFB] py-8">
      <JsonLd data={[breadcrumbJsonLd, aboutJsonLd]} />
      <div className="mx-auto max-w-5xl space-y-6 px-4">
        <Card>
          <CardHeader className="border-b border-[#E5E7EB]">
            <h1 className="text-2xl font-extrabold leading-snug tracking-tight text-[#111827]">
              About Likestore Cutters Industrial Tooling
            </h1>
            <p className="text-xs text-[#6B7280]">
              Precision CNC cutting tools, carbide inserts, spindle holders &amp;
              metrology instruments from Delhi&apos;s industrial tooling hub
            </p>
          </CardHeader>
          <CardContent className="space-y-5 pt-5 text-sm leading-relaxed text-[#374151]">
            <p>
              Likestore Cutters is India&apos;s specialized B2B and B2C e-commerce
              supply partner for CNC machine shops, VMC/HMC production lines,
              die &amp; mold toolrooms, and quality-control metrology labs. From
              our Okhla &amp; Chawri Bazar warehousing hubs in New Delhi, we
              dispatch genuine ISO carbide inserts, DIN6499B Class AA 0.010
              micron ER collets, G2.5 balanced BT-40 holders, solid carbide
              cutters, and calibrated Insize instruments across all 28 states
              and 8 union territories.
            </p>

            <div className="rounded-lg border border-[#E5E7EB] bg-[#FAF6E8]/70 p-4 space-y-2 text-xs">
              <h2 className="font-bold uppercase tracking-wider text-[#111827]">
                Our Mission &amp; Quality Assurance Standards
              </h2>
              <p className="text-[#4B5563]">
                Unplanned machine downtime and premature tool chipping cost
                modern workshops thousands per hour. Every batch stocked at
                Likestore Cutters undergoes incoming dimensional &amp; runout
                sampling, sealed manufacturer grade verification, and HSN-mapped
                GST compliance so engineers receive repeatable tool life on every
                order.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-3">
              <div className="rounded-lg border border-[#E5E7EB] bg-white p-4">
                <Wrench className="mb-2 h-5 w-5 text-[#D97706]" />
                <h3 className="text-xs font-bold text-[#111827]">
                  ISO &amp; DIN Certified
                </h3>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Strict adherence to DIN6499B collet runout, MAS403 BT40
                  tapers, and ISO insert geometries.
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E7EB] bg-white p-4">
                <Factory className="mb-2 h-5 w-5 text-[#D97706]" />
                <h3 className="text-xs font-bold text-[#111827]">
                  Direct Factory Pricing
                </h3>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Transparent per-box &amp; per-piece pricing for single-box
                  orders and OEM bulk contracts.
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E7EB] bg-white p-4">
                <Award className="mb-2 h-5 w-5 text-[#D97706]" />
                <h3 className="text-xs font-bold text-[#111827]">
                  18% GST Compliance
                </h3>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Automated CGST/SGST &amp; IGST tax invoices with buyer GSTIN
                  for full input tax credit.
                </p>
              </div>
            </div>

            {/* Brand Partner Showcase */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#111827]">
                  Authorized Brand Partners ({brands.length})
                </h2>
                <Link
                  href="/brands"
                  className="text-xs font-semibold text-[#D97706] hover:underline"
                >
                  View A–Z Directory →
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {brands.map((brand) => (
                  <Link
                    key={brand.id}
                    href={`/brands/${brand.slug}`}
                    className="group rounded-lg border border-[#E5E7EB] bg-white p-3 transition-all hover:border-[#FFD400] hover:shadow-xs"
                  >
                    <div className="mb-2 h-10 w-full">
                      <Image
                        src={brand.logoUrl}
                        alt={brand.name}
                        width={180}
                        height={40}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <p className="text-xs font-bold text-[#111827] group-hover:text-[#D97706]">
                      {brand.name}
                    </p>
                    {brand.description && (
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-[#6B7280]">
                        {brand.description}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild>
                <Link href="/wholesale">Request Wholesale Quote</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/contact-us">Contact Support Desk</Link>
              </Button>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-[#065F46]">
              <ShieldCheck className="h-4 w-4" />
              Backed by 7-day defective replacement &amp; Pan-India insured
              shipping.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
