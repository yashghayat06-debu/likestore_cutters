"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowRight,
  ShieldCheck,
  Truck,
  FileText,
} from "lucide-react";

export interface HeroBannerItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string | null;
  secondaryHref: string | null;
  imageUrl: string;
  themeBg: string;
}

const FALLBACK_SLIDES: HeroBannerItem[] = [
  {
    id: "cnc-inserts",
    badge: "ISO GRADE CARBIDE INSERTS",
    title: "Tabikut & Ceratizit Threading, Turning & Milling Inserts",
    subtitle:
      "11IR 1.5 ISO, 16ER/IR, CNMG 120408-PM & APKT 1604 packs in stock with same-day Pan-India dispatch and 18% GST tax invoice.",
    ctaLabel: "Shop Carbide Inserts",
    ctaHref: "/collections/carbide-insert",
    secondaryLabel: "Browse Threading Inserts",
    secondaryHref: "/collections/threading-inserts",
    imageUrl: "/images/banners/hero-cnc-inserts.svg",
    themeBg: "#111827",
  },
  {
    id: "er-collets",
    badge: "DIN 6499B CLASS AA · 0.010 MICRON",
    title: "Ultra-Precision Mars-Tech ER32 & ER16 Spring Collets",
    subtitle:
      "Double-ground 65Mn spring steel collets from 3mm to 20mm bore sizes, engineered for zero chatter up to 25,000 RPM.",
    ctaLabel: "Explore ER Collets",
    ctaHref: "/collections/er-collets",
    secondaryLabel: "Machine Accessories",
    secondaryHref: "/collections/machine-tools-accessories",
    imageUrl: "/images/banners/banner-precision-collets.svg",
    themeBg: "#FFFBEB",
  },
  {
    id: "bt40-holders",
    badge: "VMC & HMC SPINDLE TOOLING",
    title: "BT-40 Holders, CAT40 Pull Studs & CRM Locking Fixtures",
    subtitle:
      "G2.5 balanced MAS403 BT40-ER32 collet chucks, Mazak retention knobs, ER nuts, and hook spanners ready for dispatch.",
    ctaLabel: "Shop Machine Accessories",
    ctaHref: "/collections/machine-tools-accessories",
    secondaryLabel: "Explore BT-40 Holders",
    secondaryHref: "/collections/bt-40-holders",
    imageUrl: "/images/banners/banner-carbide-grades.svg",
    themeBg: "#18181B",
  },
  {
    id: "first100-offer",
    badge: "FIRST ORDER OFFER · CODE FIRST100",
    title: "Flat ₹ 100.00 Off + Free Expedited Shipping Above ₹ 2,000",
    subtitle:
      "Transparent tiered shipping across India: ₹100 up to ₹500, ₹50 up to ₹2,000, and Free Expedited Shipping above ₹2,000.",
    ctaLabel: "Shop New Arrivals",
    ctaHref: "/collections/new-arrivals",
    secondaryLabel: "View Shipping Policy",
    secondaryHref: "/shipping-fee",
    imageUrl: "/images/banners/hero-cnc-tooling.jpg",
    themeBg: "#111827",
  },
  {
    id: "b2b-wholesale",
    badge: "B2B WHOLESALE & 18% GST INPUT CREDIT",
    title: "Bulk CNC Machine Shop Supply & Custom GST Quotations",
    subtitle:
      "Direct factory-grade pricing on monthly carbide insert boxes, solid carbide endmills, U-drills, and Insize metrology.",
    ctaLabel: "Request Wholesale Quote",
    ctaHref: "/wholesale",
    secondaryLabel: "Track Order",
    secondaryHref: "/track-order",
    imageUrl: "/images/banners/banner-gst-wholesale.svg",
    themeBg: "#F9FAFB",
  },
];

interface HeroSlideshowProps {
  banners?: HeroBannerItem[];
}

export function HeroSlideshow({ banners }: HeroSlideshowProps) {
  const slides = banners && banners.length > 0 ? banners : FALLBACK_SLIDES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const safeIndex = activeIndex % slides.length;
  const current = slides[safeIndex];
  const isLightSlide =
    current.themeBg.toUpperCase() === "#FFFBEB" ||
    current.themeBg.toUpperCase() === "#F9FAFB" ||
    current.themeBg.toUpperCase() === "#FFFFFF" ||
    current.themeBg.toUpperCase() === "#FAF6E8";

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      style={{ backgroundColor: current.themeBg }}
      className="border-b border-[#E5E7EB]"
      aria-label="Featured CNC Tooling Slideshow"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-4 py-5 sm:py-8 lg:py-10">
        <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12">
          {/* Left Copy Column */}
          <div
            className={`space-y-3 sm:space-y-4 lg:col-span-6 ${
              isLightSlide ? "text-[#111827]" : "text-white"
            }`}
          >
            <span
              className={`inline-block rounded-full px-3 py-1 text-[10px] sm:text-[11px] font-extrabold tracking-wide ${
                isLightSlide
                  ? "bg-[#111827] text-[#FFD400]"
                  : "bg-[#FFD400] text-[#111827]"
              }`}
            >
              {current.badge}
            </span>

            <h1 className="text-xl font-black tracking-tight sm:text-3xl lg:text-4xl leading-tight">
              {current.title}
            </h1>

            <p
              className={`max-w-xl text-xs leading-relaxed sm:text-sm ${
                isLightSlide ? "text-[#4B5563]" : "text-zinc-300"
              }`}
            >
              {current.subtitle}
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href={current.ctaHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD400] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#111827] shadow-sm transition-colors hover:bg-[#F2C600]"
              >
                <span>{current.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              {current.secondaryLabel && current.secondaryHref && (
                <Link
                  href={current.secondaryHref}
                  className={`inline-flex items-center rounded-full border px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors ${
                    isLightSlide
                      ? "border-[#111827]/25 bg-white text-[#111827] hover:border-[#111827]"
                      : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {current.secondaryLabel}
                </Link>
              )}
            </div>

            <div
              className={`grid grid-cols-3 gap-2 border-t pt-3.5 text-[10px] sm:text-xs font-medium ${
                isLightSlide
                  ? "border-[#E5E7EB] text-[#374151]"
                  : "border-white/15 text-zinc-200"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 shrink-0 text-[#FFD400]" />
                <span>Free &gt; ₹2,000</span>
              </div>
              <div className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#FFD400]" />
                <span>18% GST Bill</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#FFD400]" />
                <span>DIN / ISO Spec</span>
              </div>
            </div>
          </div>

          {/* Right Clean Media Frame (no overlapping square boxes) */}
          <div className="relative lg:col-span-6">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-black/10 bg-white shadow-xl">
              <Image
                src={current.imageUrl}
                alt={current.title}
                width={960}
                height={540}
                priority
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Slideshow Controls Bar */}
        {slides.length > 1 && (
          <div
            className={`mt-4 sm:mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs ${
              isLightSlide
                ? "border-[#E5E7EB] text-[#111827]"
                : "border-white/15 text-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  isLightSlide
                    ? "border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6]"
                    : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  isLightSlide
                    ? "border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6]"
                    : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="ml-1 font-mono text-xs opacity-80">
                {safeIndex + 1} / {slides.length}
              </span>
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                className={`ml-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  isLightSlide
                    ? "border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6]"
                    : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {isPaused ? (
                  <>
                    <Play className="h-3 w-3 text-[#FFD400]" />
                    <span>Play</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3 text-[#FFD400]" />
                    <span>Pause</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${slide.badge}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex
                      ? "w-7 bg-[#FFD400]"
                      : isLightSlide
                        ? "w-2 bg-[#D1D5DB] hover:bg-[#9CA3AF]"
                        : "w-2 bg-white/35 hover:bg-white/65"
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
