"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Star,
  ChevronDown,
  ArrowRight,
  Building2,
  ShieldCheck,
  BookOpen,
} from "lucide-react";
import type { BlogArticle } from "@/lib/blog-data";
import type { CategoryTreeNode } from "@/types/catalog";

interface SpotlightTool {
  title: string;
  tag: string;
  spec: string;
  href: string;
  imageUrl: string;
}

const SPOTLIGHTS: SpotlightTool[] = [
  {
    title: "3D Indexable U-Drill Through-Coolant",
    tag: "Hole Making",
    spec: "16mm – 25mm · Dual Coolant Flutes",
    href: "/collections/u-drills",
    imageUrl: "/images/tools/turnmax-u-drill.svg",
  },
  {
    title: "Insize Digital Vernier & Metrology",
    tag: "QC Inspection",
    spec: "0.01mm Resolution · Traceable Cert",
    href: "/collections/metrology",
    imageUrl: "/images/tools/insize-digital-caliper.svg",
  },
  {
    title: "60 HRC Solid Carbide AlTiN Endmills",
    tag: "Mold & Die",
    spec: "4-Flute Micro-Grain · Hard Milling",
    href: "/collections/endmill-60-hrc",
    imageUrl: "/images/tools/turbocut-endmill-60hrc.svg",
  },
];

const CLIENTELE = [
  { name: "Precision Gears India", sector: "Automotive OEM" },
  { name: "Shakti CNC Forgings", sector: "Tier-1 Machining" },
  { name: "Apex Tool & Die Works", sector: "Mold Engineering" },
  { name: "Apex Engineering Labs", sector: "R&D & Toolrooms" },
  { name: "Bharat Industrial Systems", sector: "VMC Production" },
];

const HOME_FAQS = [
  {
    q: "Why should CNC workshops buy from Likestore Cutters?",
    a: "Every tool is sourced directly from authorized manufacturers with batch-level runout and coating verification, full 18% GST tax invoices for Input Tax Credit, and same-day dispatch on orders before 4:00 PM IST.",
  },
  {
    q: "Do you provide 18% GST invoices for B2B Input Tax Credit?",
    a: "Yes. Enter your 15-character GSTIN and legal company name at checkout or in your account profile. Intra-state Delhi orders automatically split 9% CGST + 9% SGST, and inter-state orders apply 18% IGST.",
  },
  {
    q: "What is your 7-day return & replacement policy?",
    a: "Defective, wrong-spec, or transit-damaged tooling can be returned within 7 days of delivery for a 100% refund or immediate replacement.",
  },
  {
    q: "What payment modes are accepted?",
    a: "We support Razorpay online payments (UPI, Debit/Credit Cards, NetBanking, Wallets) as well as Cash on Delivery (COD) across India.",
  },
  {
    q: "How can I track my dispatched order?",
    a: "Visit our Track Your Order page with your Order Number (e.g. #LSC1001) or your BlueDart / Delhivery / DTDC AWB tracking number.",
  },
];

export interface HomeReviewSnippet {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  productTitle: string;
  productSlug: string;
}

export function ToolingSpotlights() {
  return (
    <section className="border-t border-[#E5E7EB] bg-[#FAF6E8]/60 py-8">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black tracking-tight text-[#111827] sm:text-xl">
              Shop-Floor Tooling Spotlights
            </h2>
            <p className="text-xs text-[#6B7280]">
              High-efficiency CNC machining solutions tested for Indian workshops
            </p>
          </div>
          <Link
            href="/collections/all"
            className="text-xs font-bold text-[#111827] hover:underline"
          >
            Explore All →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SPOTLIGHTS.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group relative overflow-hidden rounded-xl border border-[#E5E7EB] bg-white p-4 transition-all hover:border-[#FFD400] hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#FFD400] px-2.5 py-0.5 text-[10px] font-extrabold text-[#111827]">
                  {item.tag}
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111827] text-[#FFD400] transition-transform group-hover:scale-110">
                  <Play className="h-3.5 w-3.5 fill-current" />
                </span>
              </div>

              <div className="my-4 flex h-40 items-center justify-center rounded-lg bg-[#F9FAFB] p-4">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  width={160}
                  height={160}
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <h3 className="text-sm font-extrabold text-[#111827] group-hover:text-[#D97706]">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-[#6B7280]">{item.spec}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClienteleAndReviewsStrip({
  reviews,
}: {
  reviews: HomeReviewSnippet[];
}) {
  return (
    <section className="border-t border-[#E5E7EB] bg-white py-8">
      <div className="mx-auto max-w-7xl space-y-8 px-3 sm:px-4">
        {/* Clientele */}
        <div>
          <p className="mb-4 text-center text-xs font-extrabold uppercase tracking-widest text-[#6B7280]">
            Trusted by Indian CNC Machine Shops &amp; Engineering Institutes
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {CLIENTELE.map((c) => (
              <div
                key={c.name}
                className="flex flex-col items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-3.5 text-center"
              >
                <Building2 className="mb-1.5 h-5 w-5 text-[#111827]" />
                <p className="text-xs font-extrabold text-[#111827]">{c.name}</p>
                <p className="text-[10px] text-[#6B7280]">{c.sector}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Verified Customer Reviews */}
        {reviews.length > 0 && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black tracking-tight text-[#111827] sm:text-xl">
                Verified Shop-Floor Reviews
              </h2>
              <span className="text-xs font-semibold text-[#065F46]">
                100% Real Order Feedback
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {reviews.slice(0, 4).map((rev) => (
                <div
                  key={rev.id}
                  className="flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-[#FAF6E8]/40 p-4"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex text-[#F59E0B]">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-3.5 w-3.5 ${
                              idx < rev.rating
                                ? "fill-[#F59E0B] text-[#F59E0B]"
                                : "text-[#D1D5DB]"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#065F46]">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </span>
                    </div>
                    <p className="line-clamp-3 text-xs leading-relaxed text-[#374151]">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  <div className="mt-3 border-t border-[#E5E7EB] pt-2.5">
                    <p className="text-xs font-bold text-[#111827]">
                      {rev.userName}
                    </p>
                    <Link
                      href={`/products/${rev.productSlug}`}
                      className="line-clamp-1 text-[11px] font-medium text-[#6B7280] hover:text-[#111827] hover:underline"
                    >
                      {rev.productTitle}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function FeaturedBlogStrip({ articles }: { articles: BlogArticle[] }) {
  return (
    <section className="border-t border-[#E5E7EB] bg-[#F9FAFB] py-8">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-[#111827] sm:text-xl">
              <BookOpen className="h-5 w-5 text-[#D97706]" />
              Featured CNC Technical Guides
            </h2>
            <p className="text-xs text-[#6B7280]">
              Machining best practices, runout inspection, and carbide grade selection
            </p>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 rounded-md bg-[#FFD400] px-3.5 py-1.5 text-xs font-bold text-[#111827] hover:bg-[#F2C600]"
          >
            All Articles
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {articles.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-white p-4 transition-all hover:border-[#FFD400] hover:shadow-md"
            >
              <div>
                <div className="mb-3 flex h-32 items-center justify-center rounded-md bg-[#FAF6E8]/50 p-3">
                  <Image
                    src={post.imageUrl}
                    alt={post.title}
                    width={120}
                    height={120}
                    className="h-full w-full object-contain transition-transform group-hover:scale-105"
                  />
                </div>
                <span className="rounded bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                  {post.category} · {post.readTime}
                </span>
                <h3 className="mt-2 line-clamp-2 text-sm font-bold text-[#111827] group-hover:text-[#D97706]">
                  {post.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#6B7280]">
                  {post.excerpt}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#111827]">
                Read guide →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeFaqAndDirectory({
  categories,
}: {
  categories: CategoryTreeNode[];
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="border-t border-[#E5E7EB] bg-white py-8">
      <div className="mx-auto max-w-7xl space-y-8 px-3 sm:px-4">
        {/* FAQ Accordion */}
        <div>
          <h2 className="mb-4 text-lg font-black tracking-tight text-[#111827] sm:text-xl">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB] bg-white">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-xs sm:text-sm font-bold text-[#111827] hover:bg-[#FAF6E8]/50 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs leading-relaxed text-[#4B5563]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* SEO Category Directory matching Jaibros */}
        <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-5 space-y-3">
          <h2 className="text-sm sm:text-base font-black text-[#111827]">
            Likestore Cutters – A Trusted Online Place for Buying Industrial Tools
          </h2>
          <div className="space-y-2 text-xs text-[#4B5563]">
            {categories.map((cat) => (
              <p key={cat.id} className="leading-relaxed">
                <Link
                  href={`/collections/${cat.slug}`}
                  className="font-bold text-[#111827] hover:underline"
                >
                  {cat.name}:
                </Link>{" "}
                {cat.children.map((sub, i) => (
                  <span key={sub.id}>
                    <Link
                      href={`/collections/${sub.slug}`}
                      className="hover:text-[#111827] hover:underline"
                    >
                      {sub.name}
                    </Link>
                    {i < cat.children.length - 1 ? " | " : ""}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
