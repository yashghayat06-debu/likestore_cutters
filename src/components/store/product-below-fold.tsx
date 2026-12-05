"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, ShieldCheck, CheckCircle2, Truck } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  initialReviews: ProductReviewItem[];
  initialRating: number;
  initialReviewCount: number;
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
  initialReviews,
  initialRating,
  initialReviewCount,
}: ProductBelowFoldProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("specs");
  const [reviews, setReviews] = useState<ProductReviewItem[]>(initialReviews);
  const [avgRating, setAvgRating] = useState(initialRating);
  const [reviewCount, setReviewCount] = useState(initialReviewCount);

  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/products/${productSlug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName,
          rating,
          comment,
        }),
      });
      const data = (await res.json()) as {
        review?: ProductReviewItem;
        rating?: number;
        reviewCount?: number;
        error?: string;
      };
      if (!res.ok || !data.review) {
        setFeedback({
          ok: false,
          text: data.error ?? "Failed to post review",
        });
      } else {
        setReviews((prev) => [data.review!, ...prev]);
        if (data.rating !== undefined) setAvgRating(data.rating);
        if (data.reviewCount !== undefined) setReviewCount(data.reviewCount);
        setUserName("");
        setComment("");
        setRating(5);
        setFeedback({
          ok: true,
          text: "Review published! Thank you for sharing shop-floor feedback.",
        });
        router.refresh();
      }
    } catch {
      setFeedback({
        ok: false,
        text: "Network error while submitting review.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-8 sm:mt-12 border-t border-[#E5E7EB] pt-6 sm:pt-8">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="flex h-auto w-full flex-nowrap overflow-x-auto no-scrollbar justify-start gap-1 bg-[#F3F4F6] p-1.5 sm:flex-wrap">
          <TabsTrigger value="specs" className="shrink-0 text-xs sm:text-sm">
            Technical Specifications
          </TabsTrigger>
          <TabsTrigger value="description" className="shrink-0 text-xs sm:text-sm">
            Description &amp; Application Guide
          </TabsTrigger>
          <TabsTrigger value="shipping" className="shrink-0 text-xs sm:text-sm">
            Shipping &amp; Returns
          </TabsTrigger>
          <TabsTrigger value="reviews" className="shrink-0 text-xs sm:text-sm">
            Customer Reviews ({reviewCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="specs">
          <div className="overflow-x-auto rounded-md border border-[#E5E7EB]">
            <table className="w-full text-left text-xs sm:text-sm">
              <tbody>
                <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
                  <th className="w-2/5 sm:w-48 px-3 py-2.5 sm:px-4 sm:py-3 font-semibold text-[#374151]">
                    Brand / Vendor
                  </th>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-[#111827]">
                    {brandName} ({vendorTag})
                  </td>
                </tr>
                <tr className="border-b border-[#E5E7EB] bg-white">
                  <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold text-[#374151]">
                    Standard Option / Pack
                  </th>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-[#111827]">
                    {defaultOptionValue}
                  </td>
                </tr>
                <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
                  <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold text-[#374151]">
                    HSN Code &amp; GST
                  </th>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-mono text-[#111827]">
                    {hsnCode} · {gstRate}% GST
                  </td>
                </tr>
                {Object.entries(specs).map(([key, value], idx) => (
                  <tr
                    key={key}
                    className={`border-b border-[#E5E7EB] last:border-b-0 ${
                      idx % 2 === 0 ? "bg-white" : "bg-[#F9FAFB]"
                    }`}
                  >
                    <th className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold text-[#374151]">
                      {key}
                    </th>
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-[#111827]">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="description">
          <div className="rounded-md border border-[#E5E7EB] bg-white p-5 space-y-4 text-sm text-[#374151]">
            <p className="leading-relaxed">{description}</p>
            <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4 space-y-1.5 text-xs">
              <p className="font-bold text-[#111827]">
                Workshop Application &amp; Handling Guide
              </p>
              <ul className="list-disc space-y-1 pl-4 text-[#4B5563]">
                <li>
                  Ensure spindle tapers, ER collet slots, and insert pockets are
                  wiped clean before clamping to maintain rated micron runout.
                </li>
                <li>
                  Use recommended flood coolant or synthetic tapping fluid (e.g.
                  OKS 390) when machining stainless steel or high-HRC alloys.
                </li>
                <li>
                  Verify torque settings on ER nuts and holder locking fixtures
                  to prevent premature tool pull-out or flank chipping.
                </li>
              </ul>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="shipping">
          <div className="rounded-md border border-[#E5E7EB] bg-white p-5 space-y-4 text-xs sm:text-sm text-[#374151]">
            <p className="flex items-center gap-2 font-bold text-[#111827]">
              <Truck className="h-4 w-4 text-[#0F2942]" />
              Exact Tiered Pan-India Shipping Rules
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Order subtotal up to ₹ 500.00:</strong> ₹ 100.00
                Standard Shipping
              </li>
              <li>
                <strong>Order subtotal ₹ 500.01 to ₹ 2,000.00:</strong> ₹ 50.00
                Standard Shipping
              </li>
              <li>
                <strong>Order subtotal above ₹ 2,000.00:</strong> ₹ 0.00 Free
                Expedited Shipping
              </li>
            </ul>
            <p className="text-xs text-[#6B7280]">
              7-Day Return Guarantee: Defective or transit-damaged industrial
              tools are eligible for 100% replacement or refund within 7 days of
              delivery.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="reviews">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Existing Reviews */}
            <div className="space-y-3 lg:col-span-7">
              <div className="flex items-center justify-between rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold text-[#111827]">
                    {avgRating.toFixed(1)}
                  </span>
                  <div className="flex text-[#F59E0B]">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < Math.round(avgRating)
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : "fill-transparent text-[#D1D5DB]"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <span className="text-xs font-medium text-[#4B5563]">
                  Based on {reviewCount} shop-floor reviews
                </span>
              </div>

              {reviews.length === 0 ? (
                <div className="rounded-md border border-[#E5E7EB] bg-white p-6 text-xs text-[#6B7280]">
                  No written reviews yet. Be the first workshop engineer to share
                  performance feedback.
                </div>
              ) : (
                reviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-md border border-[#E5E7EB] bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#111827]">
                        {review.userName}
                      </span>
                      {review.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#065F46]">
                          <ShieldCheck className="h-3 w-3" />
                          Verified Buyer
                        </span>
                      )}
                    </div>
                    <div className="my-1.5 flex text-[#F59E0B]">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3.5 w-3.5 ${
                            idx < review.rating
                              ? "fill-[#F59E0B] text-[#F59E0B]"
                              : "fill-transparent text-[#D1D5DB]"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs leading-relaxed text-[#4B5563]">
                      {review.comment}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Write a Review Form */}
            <div className="lg:col-span-5">
              <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4 space-y-4">
                <h3 className="text-sm font-bold text-[#111827]">
                  Write a Product Review
                </h3>
                <form
                  onSubmit={(e) => void handleReviewSubmit(e)}
                  className="space-y-3"
                >
                  <div className="space-y-1">
                    <Label htmlFor="reviewUserName">Your Name / Workshop</Label>
                    <Input
                      id="reviewUserName"
                      required
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="e.g. Amit Verma (Precision Gears)"
                      className="bg-white text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label>Rating</Label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <button
                          key={starVal}
                          type="button"
                          onClick={() => setRating(starVal)}
                          className="p-1 cursor-pointer"
                          aria-label={`Rate ${starVal} stars`}
                        >
                          <Star
                            className={`h-5 w-5 ${
                              starVal <= rating
                                ? "fill-[#F59E0B] text-[#F59E0B]"
                                : "fill-transparent text-[#D1D5DB]"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-1 text-xs font-semibold text-[#111827]">
                        {rating}/5
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="reviewComment">
                      Machining Feedback &amp; Finish Notes
                    </Label>
                    <textarea
                      id="reviewComment"
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share tool life, runout accuracy, or surface finish results..."
                      className="w-full rounded-md border border-[#E5E7EB] bg-white p-2.5 text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                    />
                  </div>

                  {feedback && (
                    <p
                      className={`flex items-center gap-1.5 text-xs font-medium ${
                        feedback.ok ? "text-[#065F46]" : "text-[#991B1B]"
                      }`}
                    >
                      {feedback.ok && <CheckCircle2 className="h-4 w-4" />}
                      {feedback.text}
                    </p>
                  )}

                  <Button
                    type="submit"
                    size="sm"
                    disabled={submitting}
                    className="w-full"
                  >
                    {submitting ? "Submitting Review..." : "Submit Review"}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Direct anchor section so #reviews always jumps directly to Customer Reviews */}
      <div id="reviews" className="mt-8 rounded-md border border-[#E5E7EB] bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#111827]">
            Verified Customer Reviews ({reviewCount})
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setActiveTab("reviews")}
          >
            Write a Review
          </Button>
        </div>
        {reviews.length === 0 ? (
          <p className="text-xs text-[#6B7280]">
            No reviews submitted yet. Click &ldquo;Write a Review&rdquo; above to add the first workshop review.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {reviews.map((review) => (
              <div
                key={`summary-${review.id}`}
                className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#111827]">
                    {review.userName}
                  </span>
                  {review.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#065F46]">
                      <ShieldCheck className="h-3 w-3" />
                      Verified Purchase
                    </span>
                  )}
                </div>
                <div className="my-1 flex text-[#F59E0B]">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${
                        idx < review.rating
                          ? "fill-[#F59E0B] text-[#F59E0B]"
                          : "fill-transparent text-[#D1D5DB]"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-[#4B5563]">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
