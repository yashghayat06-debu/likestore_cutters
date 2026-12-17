import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { BLOG_ARTICLES } from "@/lib/blog-data";
import { buildBreadcrumbJsonLd, buildSeoMetadata, toAbsoluteUrl } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "CNC Machining, Carbide Tooling & Metrology Guides",
  description:
    "Practical shop-floor engineering articles on indexable U-drill selection, DIN6499B ER collet runout reduction, 55 HRC vs 60 HRC carbide endmills, and Insize metrology calibration.",
  canonicalPath: "/blog",
  keywords: [
    "CNC machining guides",
    "carbide tooling knowledge hub",
    "U-drill selection guide",
    "BT40 ER32 collet runout",
    "Insize metrology guide",
    ...BLOG_ARTICLES.map((a) => a.category),
  ],
});

export default function BlogIndexPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Knowledge Hub", path: "/blog" },
  ]);

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Likedesign Cutters Knowledge Hub",
    url: toAbsoluteUrl("/blog"),
    blogPost: BLOG_ARTICLES.map((article) => ({
      "@type": "BlogPosting",
      headline: article.title,
      description: article.excerpt,
      datePublished: article.publishedAt,
      articleSection: article.category,
      url: toAbsoluteUrl(`/blog/${article.slug}`),
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <JsonLd data={[breadcrumbJsonLd, blogJsonLd]} />
      <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF6E8] p-6 sm:p-8">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD400] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#111827]">
          <BookOpen className="h-3.5 w-3.5" />
          Likedesign Cutters Knowledge Hub
        </p>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
          CNC Machining, Carbide Tooling &amp; Metrology Guides
        </h1>
        <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-[#4B5563]">
          Practical shop-floor engineering articles on insert selection, collet
          runout reduction, tool-life optimization, and inspection discipline.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
        {BLOG_ARTICLES.map((article) => (
          <Link
            key={article.slug}
            href={`/blog/${article.slug}`}
            className="group flex flex-col sm:flex-row overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-all hover:border-[#FFD400] hover:shadow-md"
          >
            <div className="flex sm:w-52 shrink-0 items-center justify-center border-b sm:border-b-0 sm:border-r border-[#F3F4F6] bg-[#FAF6E8]/40 p-5">
              <Image
                src={article.imageUrl}
                alt={article.title}
                width={180}
                height={180}
                className="h-32 w-32 object-contain transition-transform group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6B7280]">
                  <span className="rounded bg-[#FAF6E8] px-2 py-0.5 font-bold text-[#111827]">
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {article.readTime}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {article.publishedAt}
                  </span>
                </div>
                <h2 className="text-base font-extrabold leading-snug text-[#111827] group-hover:text-[#D97706]">
                  {article.title}
                </h2>
                <p className="line-clamp-2 text-xs leading-relaxed text-[#4B5563]">
                  {article.excerpt}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#111827] group-hover:text-[#D97706]">
                Read Engineering Guide <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
