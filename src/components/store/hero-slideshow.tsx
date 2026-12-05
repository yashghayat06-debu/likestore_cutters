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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  imageUrl: string;
  accentImageUrl?: string;
  bgClass: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: "cnc-inserts",
    badge: "ISO GRADE CARBIDE INSERTS",
    title: "Tabikut & Ceratizit Threading, Turning & Milling Inserts",
    subtitle:
      "11IR 1.5 ISO, 16ER/IR, CNMG 120408-PM & 3PKT100408R packs in stock with same-day Pan-India dispatch and 18% GST tax invoice.",
    ctaLabel: "Shop Carbide Inserts",
    ctaHref: "/categories/carbide-insert",
    secondaryLabel: "View 11IR Insert",
    secondaryHref: "/products/11ir-1-5-iso-internal-threading-tabikut-carbide-insert",
    imageUrl: "/images/banners/hero-cnc-tooling.jpg",
    bgClass: "bg-[#0F2942]",
  },
  {
    id: "er-collets",
    badge: "DIN 6499B CLASS AA · 0.010 MICRON",
    title: "Ultra-Precision Mars-Tech ER32 & ER16 Spring Collets",
    subtitle:
      "Double-ground 65Mn spring steel collets from 3mm to 20mm bore sizes, engineered for zero chatter at up to 25,000 RPM.",
    ctaLabel: "Explore ER Collets",
    ctaHref: "/categories/er-collets",
    secondaryLabel: "Browse ER32 Collets",
    secondaryHref: "/products/er-32-collet-din6499b-aa-0-010-micron",
    imageUrl: "/images/banners/banner-precision-collets.svg",
    accentImageUrl: "/images/tools/er32-precision-collet.svg",
    bgClass: "bg-[#111827]",
  },
  {
    id: "bt40-holders",
    badge: "VMC & HMC SPINDLE TOOLING",
    title: "BT-40 Holders, CAT40 Pull Studs & ABT40 Locking Fixtures",
    subtitle:
      "G2.5 balanced MAS403 BT40-ER32 collet chucks, Mazak BT40 retention knobs, ER nuts, and hook spanners ready for dispatch.",
    ctaLabel: "Shop Machine Accessories",
    ctaHref: "/categories/machine-tools-accessories",
    secondaryLabel: "Explore BT-40 Holders",
    secondaryHref: "/categories/bt-40-holders",
    imageUrl: "/images/banners/banner-carbide-grades.svg",
    accentImageUrl: "/images/tools/bt40-er32-holder.svg",
    bgClass: "bg-[#09192A]",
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
    imageUrl: "/images/tools/carbide-threading-insert.jpg",
    bgClass: "bg-[#0F2942]",
  },
  {
    id: "b2b-wholesale",
    badge: "B2B WHOLESALE & 18% GST INPUT CREDIT",
    title: "Bulk CNC Machine Shop Supply & Custom GST Quotations",
    subtitle:
      "Direct factory-grade pricing on monthly carbide insert boxes, solid carbide endmills, U-drills, and Insize metrology.",
    ctaLabel: "Request Wholesale Quote",
    ctaHref: "/wholesale",
    secondaryLabel: "Track Order #HMR1001",
    secondaryHref: "/track-order",
    imageUrl: "/images/banners/banner-gst-wholesale.svg",
    accentImageUrl: "/images/tools/insize-digital-caliper.svg",
    bgClass: "bg-[#1E3A5F]",
  },
];

export function HeroSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const current = SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <section
      className={`border-b border-[#E5E7EB] transition-colors duration-500 ${current.bgClass}`}
      aria-label="Featured CNC Tooling Slideshow"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-4 py-4 sm:py-8 lg:py-10">
        <div className="grid grid-cols-1 items-center gap-4 sm:gap-6 lg:grid-cols-12">
          {/* Left Copy Column */}
          <div className="space-y-3 sm:space-y-4 text-white lg:col-span-6">
            <Badge className="bg-[#F59E0B] text-[10px] sm:text-[11px] text-[#111827] hover:bg-[#F59E0B]">
              {current.badge}
            </Badge>

            <h1 className="text-xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
              {current.title}
            </h1>

            <p className="max-w-xl text-xs leading-relaxed text-slate-200 sm:text-sm">
              {current.subtitle}
            </p>

            <div className="flex flex-wrap gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
              <Button
                asChild
                size="sm"
                className="bg-[#F59E0B] text-[#111827] hover:bg-[#D97706] sm:h-9 sm:px-4 sm:text-sm"
              >
                <Link href={current.ctaHref}>
                  {current.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white sm:h-9 sm:px-4 sm:text-sm"
              >
                <Link href={current.secondaryHref}>
                  {current.secondaryLabel}
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 border-t border-white/15 pt-3 sm:pt-4 text-[10px] sm:text-[11px] text-slate-200">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <Truck className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                <span>Free &gt; ₹2,000</span>
              </div>
              <div className="flex items-center gap-1 sm:gap-1.5">
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                <span>18% GST Bill</span>
              </div>
              <div className="flex items-center gap-1 sm:gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                <span>DIN / ISO Spec</span>
              </div>
            </div>
          </div>

          {/* Right Media Column */}
          <div className="relative lg:col-span-6">
            <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-white/15 bg-white shadow-2xl">
              <Image
                src={current.imageUrl}
                alt={current.title}
                width={960}
                height={540}
                priority
                className="h-full w-full object-cover"
              />
              {current.accentImageUrl && (
                <div className="absolute bottom-2.5 right-2.5 h-16 w-16 rounded-md border border-[#E5E7EB] bg-white p-1.5 shadow-lg sm:bottom-3 sm:right-3 sm:h-32 sm:w-32 sm:p-2">
                  <Image
                    src={current.accentImageUrl}
                    alt={`${current.title} featured tool`}
                    width={128}
                    height={128}
                    className="h-full w-full object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Slideshow Controls Bar */}
        <div className="mt-3 sm:mt-5 flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-t border-white/15 pt-2.5 sm:pt-3 text-xs text-white">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous slide"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next slide"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="ml-1 font-mono text-xs text-slate-200">
              {activeIndex + 1} of {SLIDES.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to slide ${idx + 1}: ${slide.badge}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex
                    ? "w-6 bg-[#F59E0B]"
                    : "w-2 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-white/20 cursor-pointer"
          >
            {isPaused ? (
              <>
                <Play className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>Play slideshow</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>Pause slideshow</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
