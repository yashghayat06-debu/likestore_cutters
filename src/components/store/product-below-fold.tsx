"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  MessageSquarePlus,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/format";
import { DEFAULT_SHIPPING_CONFIG, type ShippingConfig } from "@/lib/gst";
import type { ProductDocument } from "@/types/catalog";

export interface ProductReviewItem {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

interface ProductBelowFoldProps {
  productSlug: string;
  brandName: string;
  vendorTag: string;
  hsnCode: string;
  gstRate: number;
  defaultOptionValue: string;
  description: string;
  specs: Record<string, string>;
  documents?: ProductDocument[];
  initialReviews: ProductReviewItem[];
  initialRating: number;
  initialReviewCount: number;
  shippingConfig?: ShippingConfig;
  warehouseState?: string;
}

export function ProductBelowFold({
  productSlug,
  brandName,
  vendorTag,
  hsnCode,
  gstRate,
  defaultOptionValue,
  description,
  specs,
  documents = [],
  initialReviews,
  initialRating,
  initialReviewCount,
  shippingConfig = DEFAULT_SHIPPING_CONFIG,
  warehouseState = "Maharashtra",
}: ProductBelowFoldProps) {
  const [activeTab, setActiveTab] = useState<
    "specs" | "description" | "shipping" | "datasheets"
  >("specs");
  const [reviews, setReviews] = useState<ProductReviewItem[]>(initialReviews);
  const [avgRating, setAvgRating] = useState(initialRating);
  const [reviewCount, setReviewCount] = useState(initialReviewCount);
  const [starFilter, setStarFilter] = useState<number | "ALL">("ALL");

  const [reviewerName, setReviewerName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const specRows: Array<[string, string]> = [
    ["Brand / OEM", brandName],
    ["Vendor / Importer", vendorTag],
    ["HSN Code", hsnCode],
    ["Applicable GST Rate", `${gstRate}% (CGST/SGST or IGST)`],
    ["Primary Variant Option", defaultOptionValue],
    ...Object.entries(specs),
  ];

  // Rating breakdown histogram
  const ratingHistogram = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) {
      const clamped = Math.min(5, Math.max(1, Math.round(r.rating)));
      counts[clamped] = (counts[clamped] ?? 0) + 1;
    }
    return counts;
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (starFilter === "ALL") return reviews;
    return reviews.filter((r) => Math.round(r.rating) === starFilter);
  }, [reviews, starFilter]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/products/${productSlug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: reviewerName.trim(),
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        rating?: number;
        reviewCount?: number;
        review?: ProductReviewItem;
      };
      if (!res.ok || !json.review) {
        setFeedback({
          type: "err",
          text: json.error ?? "Unable to submit review.",
        });
      } else {
        setReviews((prev) => [json.review as ProductReviewItem, ...prev]);
        if (typeof json.rating === "number") setAvgRating(json.rating);
        if (typeof json.reviewCount === "number")
          setReviewCount(json.reviewCount);
        setReviewerName("");
        setReviewComment("");
        setReviewRating(5);
        setFeedback({
          type: "ok",
          text: "Thank you! Your workshop review is now live.",
        });
      }
    } catch {
      setFeedback({
        type: "err",
        text: "Network error while submitting review.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-10 space-y-10">
      {/* Specification & Policy Tabs */}
      <section
        id="datasheets-section"
        className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white"
      >
        <div className="flex flex-wrap border-b border-[#E5E7EB] bg-[#FAF6E8]/70">
          {(
            [
              { id: "specs", label: "Technical Specifications" },
              { id: "description", label: "Engineering Overview" },
              { id: "shipping", label: "Shipping & GST Rules" },
              ...(documents.length > 0
                ? [
                    {
                      id: "datasheets" as const,
                      label: `Datasheets (${documents.length})`,
                    },
                  ]
                : []),
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-5 py-3 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "border-[#111827] bg-white text-[#111827]"
                  : "border-transparent text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6">
          {activeTab === "specs" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <tbody className="divide-y divide-[#E5E7EB]">
                  {specRows.map(([k, v], idx) => (
                    <tr
                      key={k}
                      className={idx % 2 === 0 ? "bg-[#F9FAFB]" : "bg-white"}
                    >
                      <th className="w-48 px-4 py-2.5 font-semibold text-[#4B5563]">
                        {k}
                      </th>
                      <td className="px-4 py-2.5 font-mono text-[#111827]">
                        {v}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "description" && (
            <div className="space-y-3 text-sm leading-relaxed text-[#374151]">
              <p>{description}</p>
              <p>
                Supplied with batch traceability by{" "}
                <strong>Likedesign Cutters Industrial Tooling</strong>.
                Recommended for CNC turning centers, VMC machining centers, and
                production toolrooms across India.
              </p>
            </div>
          )}

          {activeTab === "shipping" && (
            <div className="space-y-4 text-xs sm:text-sm text-[#374151]">
              <p className="flex items-center gap-2 font-bold text-[#111827]">
                <Truck className="h-4 w-4 text-[#D97706]" />
                Deterministic Pan-India Shipping Structure
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  Orders up to {formatINR(shippingConfig.tier1Max)}:{" "}
                  <strong>{formatINR(shippingConfig.baseFeeUnder500)}</strong>{" "}
                  ({shippingConfig.standardLabel})
                </li>
                <li>
                  Orders above {formatINR(shippingConfig.tier1Max)} up to{" "}
                  {formatINR(shippingConfig.freeThreshold)}:{" "}
                  <strong>{formatINR(shippingConfig.midTierFee)}</strong> (
                  {shippingConfig.standardLabel})
                </li>
                <li>
                  Orders above {formatINR(shippingConfig.freeThreshold)}:{" "}
                  <strong className="text-[#059669]">₹ 0.00</strong> (
                  {shippingConfig.freeLabel})
                </li>
              </ul>
              <p className="flex items-center gap-2 font-medium text-[#111827]">
                <ShieldCheck className="h-4 w-4 text-[#059669]" />
                GST Tax Invoice with HSN {hsnCode} automatically generated for
                every order (CGST+SGST for intra-state {warehouseState}, IGST
                for other states).
              </p>
            </div>
          )}

          {activeTab === "datasheets" && documents.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {documents.map((doc) => (
                <a
                  key={doc.url}
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#FAF6E8]/60 p-4 transition-colors hover:border-[#FFD400]"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-[#DC2626]" />
                    <div>
                      <p className="text-sm font-bold text-[#111827]">
                        {doc.name}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        PDF Technical Catalog
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-[#4B5563]" />
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Customer Reviews + Star Breakdown Histogram */}
      <section
        id="reviews-section"
        className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-6"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          {/* Left Rating Summary & Histogram */}
          <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-[#FAF6E8]/60 p-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                Customer Rating
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#111827]">
                  {avgRating > 0 ? avgRating.toFixed(1) : "—"}
                </span>
                <span className="text-xs text-[#6B7280]">out of 5</span>
              </div>
              <div className="mt-1 flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(avgRating)
                        ? "fill-[#F59E0B] text-[#F59E0B]"
                        : "text-[#D1D5DB]"
                    }`}
                  />
                ))}
                <span className="ml-1 text-xs text-[#6B7280]">
                  ({reviewCount} reviews)
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = ratingHistogram[star] ?? 0;
                const pct =
                  reviews.length > 0
                    ? Math.round((count / reviews.length) * 100)
                    : 0;
                const active = starFilter === star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      setStarFilter(active ? "ALL" : star)
                    }
                    className={`flex w-full items-center gap-2 rounded px-1.5 py-1 text-xs transition-colors cursor-pointer ${
                      active ? "bg-[#FFD400]/40 font-bold" : "hover:bg-white"
                    }`}
                  >
                    <span className="w-7 text-left font-mono font-semibold text-[#111827]">
                      {star}★
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E5E7EB]">
                      <div
                        className="h-full rounded-full bg-[#F59E0B]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-[11px] text-[#6B7280]">
                      {count}
                    </span>
                  </button>
                );
              })}
              {starFilter !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setStarFilter("ALL")}
                  className="text-[11px] font-semibold text-[#D97706] hover:underline cursor-pointer"
                >
                  Show all ratings
                </button>
              )}
            </div>
          </div>

          {/* Right Review List + Submit Review Form */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#111827]">
                Verified Workshop Reviews
              </h2>
              <span className="text-xs text-[#6B7280]">
                Showing {filteredReviews.length} of {reviews.length} reviews
              </span>
            </div>

            {filteredReviews.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#E5E7EB] p-6 text-center text-xs text-[#6B7280]">
                No reviews match the selected filter yet. Share your shop-floor
                machining experience below!
              </p>
            ) : (
              <div className="space-y-3">
                {filteredReviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]/60 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#111827]">
                          {review.userName}
                        </span>
                        {review.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-bold text-[#065F46]">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#6B7280]">
                        {new Date(review.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 text-[#F59E0B]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < review.rating
                              ? "fill-[#F59E0B]"
                              : "text-[#D1D5DB]"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm text-[#374151]">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Review Submission Form */}
            <form
              onSubmit={handleSubmitReview}
              className="rounded-xl border border-[#E5E7EB] bg-[#FAF6E8]/40 p-4 space-y-3"
            >
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#111827]">
                <MessageSquarePlus className="h-4 w-4 text-[#D97706]" />
                Write a Machining Review
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#374151]">
                    Your Name / Workshop
                  </label>
                  <Input
                    required
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="e.g. Suresh CNC Works"
                    className="h-9 bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#374151]">
                    Star Rating
                  </label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#111827]"
                  >
                    <option value={5}>5 Stars — Excellent Performance</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Satisfactory</option>
                    <option value={2}>2 Stars — Subpar</option>
                    <option value={1}>1 Star — Poor</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                  Tool Life, Surface Finish &amp; Machining Notes
                </label>
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share RPM, material machined (SS316, EN24, Aluminium), and insert life..."
                  className="w-full rounded-md border border-[#E5E7EB] bg-white p-2.5 text-xs text-[#111827] focus:border-[#111827] focus:outline-none"
                />
              </div>

              {feedback && (
                <p
                  className={`text-xs font-medium ${
                    feedback.type === "ok" ? "text-[#065F46]" : "text-[#991B1B]"
                  }`}
                >
                  {feedback.text}
                </p>
              )}

              <Button type="submit" disabled={submitting} size="sm">
                {submitting ? "Posting..." : "Submit Review"}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
