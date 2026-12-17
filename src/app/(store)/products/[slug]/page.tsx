import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { ProductMediaGallery } from "@/components/store/product-media-gallery";
import { ProductDetailClient } from "@/components/store/product-detail-client";
import { ProductBelowFold } from "@/components/store/product-below-fold";
import { ProductCard } from "@/components/store/product-card";
import { DEFAULT_PRODUCT_IMAGE, formatINR, safeJsonParse } from "@/lib/format";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import {
  buildBreadcrumbJsonLd,
  buildSeoMetadata,
  toAbsoluteUrl,
} from "@/lib/seo";
import { getShippingConfig, getSiteContentConfig } from "@/lib/store-settings";
import type { ProductDocument } from "@/types/catalog";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return buildSeoMetadata({
      title: "Product Not Found",
      description:
        "The requested CNC cutting tool or SKU is currently unavailable on Likedesign Cutters.",
      noIndex: true,
      follow: true,
    });
  }

  const defaultVariant =
    product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];
  const anyInStock = product.variants.some((v) => v.stockQty > 0);
  const primarySku = defaultVariant?.sku ?? product.skuPrefix;
  const priceSnippet = defaultVariant
    ? `Price: ${formatINR(defaultVariant.price)} | `
    : "";

  return buildSeoMetadata({
    title: `${product.title} (${product.brand.name})`,
    description: `${product.description} ${priceSnippet}SKU: ${primarySku} | HSN: ${product.hsnCode} | ${product.gstRate}% GST Invoice available.`,
    canonicalPath: `/products/${product.slug}`,
    useColocatedOgImages: true,
    keywords: [
      product.title,
      product.brand.name,
      product.category.name,
      product.category.parent?.name,
      product.skuPrefix,
      `HSN ${product.hsnCode}`,
      ...product.variants.map((v) => v.sku).slice(0, 8),
    ],
    other: {
      ...(defaultVariant
        ? {
            "product:price:amount": defaultVariant.price.toFixed(2),
            "product:price:currency": "INR",
          }
        : {}),
      "product:availability": anyInStock ? "in stock" : "out of stock",
      "product:brand": product.brand.name,
      "product:category": product.category.name,
      "product:retailer_item_id": primarySku,
    },
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [relatedProducts, shippingConfig, siteContent] = await Promise.all([
    getRelatedProducts(product.id, product.categoryId, product.category.parentId),
    getShippingConfig(),
    getSiteContentConfig(),
  ]);

  const images = safeJsonParse<string[]>(product.imagesJson, []);
  const documents = safeJsonParse<ProductDocument[]>(
    product.documentsJson,
    []
  );
  const primaryImage = images[0] ?? DEFAULT_PRODUCT_IMAGE;
  const specs = safeJsonParse<Record<string, string>>(product.specsJson, {});

  const defaultVariant =
    product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];
  const anyInStock = product.variants.some((v) => v.stockQty > 0);
  const productUrl = toAbsoluteUrl(`/products/${product.slug}`);
  const prices = product.variants.map((v) => v.price);
  const lowPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const highPrice = prices.length > 0 ? Math.max(...prices) : 0;

  const offersSchema =
    product.variants.length > 1
      ? {
          "@type": "AggregateOffer",
          url: productUrl,
          priceCurrency: "INR",
          lowPrice,
          highPrice,
          offerCount: product.variants.length,
          availability: anyInStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          offers: product.variants.map((variant) => ({
            "@type": "Offer",
            url: productUrl,
            sku: variant.sku,
            name: `${product.title} — ${variant.optionValue}`,
            priceCurrency: "INR",
            price: variant.price,
            availability:
              variant.stockQty > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: {
              "@type": "Organization",
              name: siteContent.brandName,
            },
          })),
        }
      : {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: "INR",
          price: defaultVariant?.price ?? 0,
          sku: defaultVariant?.sku ?? product.skuPrefix,
          availability: anyInStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          seller: {
            "@type": "Organization",
            name: siteContent.brandName,
          },
        };

  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    url: productUrl,
    image: images.map((img) => toAbsoluteUrl(img)),
    description: product.description,
    sku: defaultVariant?.sku ?? product.skuPrefix,
    mpn: product.skuPrefix,
    category: product.category.name,
    brand: {
      "@type": "Brand",
      name: product.brand.name,
    },
    offers: offersSchema,
  };

  if (product.reviewCount > 0) {
    productJsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    };
  }

  if (product.reviews.length > 0) {
    productJsonLd.review = product.reviews.slice(0, 5).map((rev) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: rev.userName,
      },
      datePublished: rev.createdAt.toISOString(),
      reviewBody: rev.comment,
      reviewRating: {
        "@type": "Rating",
        ratingValue: rev.rating,
        bestRating: 5,
        worstRating: 1,
      },
    }));
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    ...(product.category.parent
      ? [
          {
            name: product.category.parent.name,
            path: `/collections/${product.category.parent.slug}`,
          },
        ]
      : []),
    {
      name: product.category.name,
      path: `/collections/${product.category.slug}`,
    },
    { name: product.title, path: `/products/${product.slug}` },
  ]);

  const serializedReviews = product.reviews.map((r) => ({
    id: r.id,
    userName: r.userName,
    rating: r.rating,
    comment: r.comment,
    verifiedPurchase: r.verifiedPurchase,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <div className="mx-auto w-full max-w-7xl px-3 sm:px-4 py-4 sm:py-6">
      <JsonLd data={[productJsonLd, breadcrumbJsonLd]} />

      {/* Breadcrumbs */}
      <nav
        className="mb-4 sm:mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#6B7280]"
        aria-label="Breadcrumb"
      >
        <Link href="/" className="hover:text-[#111827]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {product.category.parent && (
          <>
            <Link
              href={`/collections/${product.category.parent.slug}`}
              className="hover:text-[#111827]"
            >
              {product.category.parent.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        <Link
          href={`/collections/${product.category.slug}`}
          className="hover:text-[#111827]"
        >
          {product.category.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-medium text-[#111827]">
          {product.title}
        </span>
      </nav>

      {/* Main 2-Column PDP Layout */}
      <div className="grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductMediaGallery
            images={images}
            title={product.title}
            productId={product.id}
            slug={product.slug}
          />
        </div>

        <div className="lg:col-span-6">
          <ProductDetailClient
            productId={product.id}
            slug={product.slug}
            title={product.title}
            description={product.description}
            brandName={product.brand.name}
            brandSlug={product.brand.slug}
            vendorTag={product.vendorTag}
            hsnCode={product.hsnCode}
            gstRate={product.gstRate}
            imageUrl={primaryImage}
            isNewArrival={product.isNewArrival}
            rating={product.rating}
            reviewCount={product.reviewCount}
            variants={product.variants}
            documents={documents}
            shippingConfig={shippingConfig}
          />
        </div>
      </div>

      {/* Below-the-Fold Technical Tabs & Interactive Review Submission */}
      <ProductBelowFold
        productSlug={product.slug}
        brandName={product.brand.name}
        vendorTag={product.vendorTag}
        hsnCode={product.hsnCode}
        gstRate={product.gstRate}
        defaultOptionValue={defaultVariant?.optionValue ?? "Standard"}
        description={product.description}
        specs={specs}
        documents={documents}
        initialReviews={serializedReviews}
        initialRating={product.rating}
        initialReviewCount={product.reviewCount}
        shippingConfig={shippingConfig}
        warehouseState={siteContent.warehouseState}
      />

      {/* Related Industrial Tools */}
      {relatedProducts.length > 0 && (
        <section className="mt-12 border-t border-[#E5E7EB] pt-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
                Related Industrial Tools
              </h2>
              <p className="text-xs text-[#6B7280]">
                Compatible &amp; complementary CNC tooling from {product.category.name}
              </p>
            </div>
            <Link
              href={`/collections/${product.category.slug}`}
              className="text-xs font-semibold text-[#D97706] hover:underline"
            >
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            {relatedProducts.slice(0, 8).map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
