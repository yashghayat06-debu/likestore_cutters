"use client";

import { useState } from "react";
import Image from "next/image";
import { ZoomIn, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProductMediaGalleryProps {
  images: string[];
  title: string;
}

export function ProductMediaGallery({
  images,
  title,
}: ProductMediaGalleryProps) {
  const safeImages =
    images.length > 0 ? images : ["/images/tools/er32-precision-collet.svg"];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | null>(
    null
  );

  const activeImage = safeImages[activeIndex] ?? safeImages[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  return (
    <>
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        {/* Vertical / Horizontal Thumbnail Strip */}
        <div className="flex gap-2 overflow-x-auto sm:flex-col sm:w-20 sm:shrink-0">
          {safeImages.map((imgUrl, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-md border bg-white p-1.5 transition-all cursor-pointer ${
                  isActive
                    ? "border-[#0F2942] ring-2 ring-[#0F2942]/20"
                    : "border-[#E5E7EB] hover:border-[#9CA3AF]"
                }`}
                aria-label={`View image ${idx + 1}`}
              >
                <Image
                  src={imgUrl}
                  alt={`${title} thumbnail ${idx + 1}`}
                  width={80}
                  height={80}
                  className="h-full w-full object-contain"
                />
              </button>
            );
          })}
        </div>

        {/* Main Viewer with Hover Lens Zoom + Click-to-Zoom Lightbox */}
        <div
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setZoomOrigin(null)}
          onClick={() => setLightboxOpen(true)}
          className="group relative flex aspect-[4/3] sm:aspect-square flex-1 cursor-zoom-in items-center justify-center overflow-hidden rounded-md border border-[#E5E7EB] bg-white p-4 sm:p-6"
        >
          <Image
            src={activeImage}
            alt={title}
            width={560}
            height={560}
            priority
            style={
              zoomOrigin
                ? {
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    transform: "scale(1.85)",
                  }
                : undefined
            }
            className="h-full w-full object-contain transition-transform duration-150 ease-out"
          />

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(true);
            }}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white/95 px-2.5 py-1 text-xs font-medium text-[#111827] shadow-xs transition-colors hover:bg-[#F9FAFB] cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5 text-[#0F2942]" />
            Zoom
          </button>
        </div>
      </div>

      {/* Lightbox Modal */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="pr-8 truncate text-sm">{title}</DialogTitle>
          </DialogHeader>

          <div className="relative flex aspect-square max-h-[72vh] w-full items-center justify-center bg-white p-6">
            <Image
              src={activeImage}
              alt={`${title} zoomed view`}
              width={800}
              height={800}
              className="h-full w-full object-contain"
            />

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (prev) => (prev - 1 + safeImages.length) % safeImages.length
                    )
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-[#E5E7EB] bg-white p-2 shadow-md hover:bg-[#F9FAFB] cursor-pointer"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-5 w-5 text-[#111827]" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % safeImages.length)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-[#E5E7EB] bg-white p-2 shadow-md hover:bg-[#F9FAFB] cursor-pointer"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-5 w-5 text-[#111827]" />
                </button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
