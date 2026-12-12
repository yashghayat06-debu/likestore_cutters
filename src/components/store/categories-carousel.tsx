"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CategoryTile {
  label: string;
  href: string;
  imageUrl: string;
}

const CAROUSEL_TILES: CategoryTile[] = [
  { label: "Router Tools", href: "/collections/router-tools", imageUrl: "/images/categories/router-tools.svg" },
  { label: "Inserts", href: "/collections/carbide-insert", imageUrl: "/images/categories/carbide-insert.svg" },
  { label: "Cutters", href: "/collections/carbide-cutters", imageUrl: "/images/categories/carbide-cutters.svg" },
  { label: "Gauges", href: "/collections/gauges", imageUrl: "/images/categories/gauges.svg" },
  { label: "Hand Tools", href: "/collections/hand-tools", imageUrl: "/images/categories/hand-tools.svg" },
  { label: "Power Tools", href: "/collections/machines", imageUrl: "/images/categories/machines.svg" },
  { label: "Metrology", href: "/collections/metrology", imageUrl: "/images/categories/measuring-instruments.svg" },
  { label: "Torx Keys", href: "/collections/torx-keys", imageUrl: "/images/categories/torx-keys.svg" },
  { label: "Tap Collets", href: "/collections/tap-collets", imageUrl: "/images/categories/tap-collets.svg" },
  { label: "Spanners", href: "/collections/er-spanners", imageUrl: "/images/categories/er-spanners.svg" },
  { label: "ER Nuts", href: "/collections/er-nuts", imageUrl: "/images/categories/er-nuts.svg" },
  { label: "U Drills", href: "/collections/u-drills", imageUrl: "/images/categories/u-drills.svg" },
  { label: "Ballnose", href: "/collections/ballnose-55-hrc", imageUrl: "/images/categories/ballnose.svg" },
  { label: "Endmill", href: "/collections/endmill-60-hrc", imageUrl: "/images/categories/endmill.svg" },
  { label: "Boring", href: "/collections/boring-bars", imageUrl: "/images/categories/boring.svg" },
  { label: "Chucks", href: "/collections/bt-40-holders", imageUrl: "/images/categories/chucks.svg" },
  { label: "Drill Chuck", href: "/collections/drill-chucks", imageUrl: "/images/categories/drill-chuck.svg" },
  { label: "HSS Tools", href: "/collections/hss-tools", imageUrl: "/images/categories/hss-tools.svg" },
];

export function CategoriesCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const offset = direction === "left" ? -360 : 360;
    scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-7xl px-3 sm:px-4 py-6 sm:py-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black tracking-tight text-[#111827] sm:text-xl">
            Shop By Categories
          </h2>
          <p className="text-[11px] sm:text-xs text-[#6B7280]">
            Precision CNC cutters, carbide inserts, metrology, and spindle accessories
          </p>
        </div>

        <div className="hidden sm:flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByAmount("left")}
            aria-label="Scroll categories left"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] hover:border-[#111827] hover:bg-[#FAF6E8] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount("right")}
            aria-label="Scroll categories right"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] hover:border-[#111827] hover:bg-[#FAF6E8] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 3-Column Circular Grid on Mobile, Horizontal Circular Carousel on Desktop matching jaibros.com */}
      <div
        ref={scrollRef}
        className="grid grid-cols-3 gap-3 sm:flex sm:gap-4 sm:overflow-x-auto sm:pb-2 sm:scroll-smooth no-scrollbar"
      >
        {CAROUSEL_TILES.map((tile) => (
          <Link
            key={tile.label}
            href={tile.href}
            className="group flex flex-col items-center text-center sm:w-28 sm:shrink-0"
          >
            <div className="mb-2 flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border-2 border-[#E5E7EB] bg-white p-3 transition-all duration-200 group-hover:border-[#FFD400] group-hover:bg-[#FFFDF2] group-hover:shadow-md">
              <Image
                src={tile.imageUrl}
                alt={tile.label}
                width={80}
                height={80}
                className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </div>
            <span className="line-clamp-1 text-[11px] sm:text-xs font-bold text-[#111827] group-hover:text-[#D97706]">
              {tile.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
