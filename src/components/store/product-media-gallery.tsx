"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Heart,
  Share2,
  X,
  ZoomIn,
} from "lucide-react";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/format";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";

interface ProductMediaGalleryProps {
  images: string[];
  title: string;
  productId?: string;
  slug?: string;
}

export function ProductMediaGallery({
  images,
  title,
  productId,
  slug,
}: ProductMediaGalleryProps) {
  const router = useRouter();
  const isAuthenticated = useCartStore((state) => state.isAuthenticated);
  const wishlistIds = useWishlistStore((state) => state.productIds);
  const toggleWishlistLocal = useWishlistStore((state) => state.toggleLocal);

  const galleryImages = images.length > 0 ? images : [DEFAULT_PRODUCT_IMAGE];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeImage = galleryImages[selectedIndex] ?? galleryImages[0];
  const isWishlisted = productId ? wishlistIds.includes(productId) : false;

  const handlePrev = () => {
    setSelectedIndex((prev) =>
      prev <= 0 ? galleryImages.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setSelectedIndex((prev) =>
      prev >= galleryImages.length - 1 ? 0 : prev + 1
    );
  };

  const handleWishlistToggle = async () => {
    if (!productId || !slug) return;
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }
    toggleWishlistLocal(productId);
    try {
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
    } catch {
      toggleWishlistLocal(productId);
    }
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : "";
    if (!shareUrl) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        {/* Vertical Thumbnails */}
        {galleryImages.length > 1 && (
          <div className="flex flex-row gap-2.5 overflow-x-auto pb-1 sm:flex-col sm:overflow-visible sm:pb-0">
            {galleryImages.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-white p-1.5 transition-all cursor-pointer ${
                  idx === selectedIndex
                    ? "border-[#111827] ring-2 ring-[#FFD400]"
                    : "border-[#E5E7EB] hover:border-[#9CA3AF]"
                }`}
                aria-label={`View image ${idx + 1}`}
              >
                <Image
                  src={src}
                  alt={`${title} thumbnail ${idx + 1}`}
                  width={64}
                  height={64}
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>
        )}

        {/* Main Image Viewer */}
        <div className="group relative flex-1 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
          <div className="relative flex aspect-square items-center justify-center p-6 sm:p-10">
            <Image
              src={activeImage}
              alt={title}
              width={640}
              height={640}
              priority
              onClick={() => setZoomOpen(true)}
              className="max-h-full max-w-full cursor-zoom-in object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </div>

          {/* Left/Right Navigation Arrows */}
          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#111827] shadow-sm transition hover:border-[#FFD400] hover:bg-[#FAF6E8] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next image"
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#111827] shadow-sm transition hover:border-[#FFD400] hover:bg-[#FAF6E8] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          {/* Top-Right Wishlist & Share Floating Controls */}
          <div className="absolute right-3 top-3 flex flex-col gap-2">
            {productId && slug && (
              <button
                type="button"
                onClick={() => void handleWishlistToggle()}
                aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#4B5563] shadow-sm transition-colors hover:border-[#FFD400] hover:text-[#DC2626] cursor-pointer"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isWishlisted ? "fill-[#DC2626] text-[#DC2626]" : ""
                  }`}
                />
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleShare()}
              aria-label="Share product link"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#4B5563] shadow-sm transition-colors hover:border-[#FFD400] hover:text-[#111827] cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#059669]" />
              ) : (
                <Share2 className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Image Counter Pill */}
          {galleryImages.length > 1 && (
            <div className="absolute bottom-3 left-3 rounded-full border border-[#E5E7EB] bg-white/95 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#111827] shadow-xs">
              {selectedIndex + 1} / {galleryImages.length}
            </div>
          )}

          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#111827] shadow-xs transition hover:border-[#FFD400] hover:bg-[#FAF6E8] cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5 text-[#D97706]" />
            Zoom
          </button>
        </div>
      </div>

      {/* Lightbox Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl rounded-xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute right-3 top-3 rounded-full border border-[#E5E7EB] bg-white p-1.5 text-[#4B5563] hover:text-[#111827] cursor-pointer"
              aria-label="Close zoom preview"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative flex max-h-[75vh] items-center justify-center">
              <Image
                src={activeImage}
                alt={title}
                width={900}
                height={900}
                className="max-h-[72vh] w-auto object-contain"
              />
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous zoomed image"
                    className="absolute left-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] shadow cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next zoomed image"
                    className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] shadow cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            <p className="mt-3 text-center text-xs font-medium text-[#6B7280]">
              {title} ({selectedIndex + 1} / {galleryImages.length})
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
