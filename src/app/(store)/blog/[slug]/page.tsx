import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { BLOG_ARTICLES } from "@/lib/blog-data";
import { Button } from "@/components/ui/button";
import {
  buildBreadcrumbJsonLd,
  buildSeoMetadata,
  SITE_LEGAL_NAME,
  toAbsoluteUrl,
} from "@/lib/seo";

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = BLOG_ARTICLES.find((item) => item.slug === slug);

  if (!article) {
    return buildSeoMetadata({
      title: "Article Not Found",
      description: "The requested CNC machining guide could not be found.",
      noIndex: true,
      follow: true,
    });
  }

  return buildSeoMetadata({
    title: article.title,
    description: article.excerpt,
    canonicalPath: `/blog/${article.slug}`,
    ogType: "article",
    publishedTime: new Date(article.publishedAt).toISOString(),
    section: article.category,
    articleAuthors: [SITE_LEGAL_NAME],
    tags: [article.category, "CNC Machining", "Industrial Tooling"],
    keywords: [
      article.category,
      article.title,
      "CNC machining guide",
      "shop-floor tooling",
    ],
  });
}

export default async function BlogArticlePage({
  params,
}: BlogArticlePageProps) {
  const { slug } = await params;
  const article = BLOG_ARTICLES.find((item) => item.slug === slug);

  if (!article) {
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Knowledge Hub", path: "/blog" },
    { name: article.title, path: `/blog/${article.slug}` },
  ]);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    description: article.excerpt,
    articleSection: article.category,
    datePublished: new Date(article.publishedAt).toISOString(),
    image: toAbsoluteUrl("/opengraph-image"),
    mainEntityOfPage: toAbsoluteUrl(`/blog/${article.slug}`),
    author: {
      "@type": "Organization",
      name: SITE_LEGAL_NAME,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_LEGAL_NAME,
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl("/icon"),
      },
    },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <JsonLd data={[breadcrumbJsonLd, articleJsonLd]} />
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] hover:text-[#D97706]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Tooling Knowledge Hub
      </Link>

      <article className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
        <div className="border-b border-[#E5E7EB] bg-[#FAF6E8]/70 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B7280]">
            <span className="rounded bg-[#FFD400] px-2.5 py-0.5 font-bold text-[#111827]">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {article.readTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Published {article.publishedAt}
            </span>
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold leading-tight text-[#111827]">
            {article.title}
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">{article.excerpt}</p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-6">
            <Image
              src={article.imageUrl}
              alt={article.title}
              width={280}
              height={280}
              className="h-48 w-48 object-contain"
            />
          </div>

          <div className="space-y-6">
            {article.sections.map((section) => (
              <section key={section.heading} className="space-y-2">
                <h2 className="text-lg font-extrabold text-[#111827]">
                  {section.heading}
                </h2>
                <p className="text-sm leading-relaxed text-[#374151]">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-[#FAF6E8]/60 p-5">
            <div>
              <p className="text-sm font-bold text-[#111827]">
                Ready to source CNC tools for this application?
              </p>
              <p className="text-xs text-[#4B5563]">
                Browse ISO &amp; DIN certified tools ready for dispatch across
                India.
              </p>
            </div>
            <Button asChild>
              <Link href="/collections/all">Browse Tooling Catalog</Link>
            </Button>
          </div>
        </div>
      </article>
    </div>
  );
}
