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
  {
    label: "Router Tools",
    href: "/categories/router-tools",
    imageUrl: "/images/tools/cnc-vbit-router.svg",
  },
  {
    label: "Inserts",
    href: "/categories/carbide-insert",
    imageUrl: "/images/tools/carbide-threading-insert.jpg",
  },
  {
    label: "Cutters",
    href: "/categories/carbide-cutters",
    imageUrl: "/images/tools/ballnose-55hrc.svg",
  },
  {
    label: "Gauges",
    href: "/categories/gauges",
    imageUrl: "/images/tools/thread-ring-gauge.svg",
  },
  {
    label: "Hand Tools",
    href: "/categories/hand-tools",
    imageUrl: "/images/tools/eastman-allen-key-set.svg",
  },
  {
    label: "Power Tools",
    href: "/categories/machines",
    imageUrl: "/images/tools/abt40-locking-device.svg",
  },
  {
    label: "Metrology",
    href: "/categories/metrology",
    imageUrl: "/images/tools/insize-digital-caliper.svg",
  },
  {
    label: "Torx Keys",
    href: "/categories/hex-allen-keys",
    imageUrl: "/images/tools/eastman-allen-key-set.svg",
  },
  {
    label: "Tap Collets",
    href: "/categories/machine-taps",
    imageUrl: "/images/tools/hss-spiral-tap.svg",
  },
  {
    label: "Spanners",
    href: "/categories/er-spanners",
    imageUrl: "/images/tools/er16-spanner.svg",
  },
  {
    label: "ER Nuts",
    href: "/categories/er-nuts",
    imageUrl: "/images/tools/er20-nut-set.svg",
  },
  {
    label: "U Drills",
    href: "/categories/u-drills",
    imageUrl: "/images/tools/u-drill-wc.svg",
  },
  {
    label: "Ballnose",
    href: "/categories/ballnose-55-hrc",
    imageUrl: "/images/tools/ballnose-55hrc.svg",
  },
  {
    label: "Endmill",
    href: "/categories/endmill-60-hrc",
    imageUrl: "/images/tools/endmill-60hrc.svg",
  },
  {
    label: "Boring",
    href: "/categories/boring-bars",
    imageUrl: "/images/tools/s20r-boring-bar.svg",
  },
  {
    label: "Chucks",
    href: "/categories/bt-40-holders",
    imageUrl: "/images/tools/bt40-er32-holder.svg",
  },
  {
    label: "Drill Chuck",
    href: "/categories/drills",
    imageUrl: "/images/tools/hss-m35-drill-set.svg",
  },
  {
    label: "HSS Tools",
    href: "/categories/hss-tools",
    imageUrl: "/images/tools/hss-spiral-tap.svg",
  },
];

export function CategoriesCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const offset = direction === "left" ? -320 : 320;
    scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-7xl px-3 sm:px-4 py-5 sm:py-8">
      <div className="mb-3 sm:mb-4 flex items-center justify-between gap-2 sm:gap-3">
        <div>
          <h2 className="text-base font-extrabold tracking-tight text-[#111827] sm:text-xl">
            Shop By Categories
          </h2>
          <p className="text-[11px] sm:text-xs text-[#6B7280]">
            Browse precision CNC tooling, cutters, metrology, and spindle accessories
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByAmount("left")}
            aria-label="Scroll categories left"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#111827] hover:border-[#0F2942] hover:bg-[#F9FAFB] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount("right")}
            aria-label="Scroll categories right"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#111827] hover:border-[#0F2942] hover:bg-[#F9FAFB] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-2.5 sm:gap-3 overflow-x-auto pb-1 sm:pb-2 scroll-smooth no-scrollbar"
      >
        {CAROUSEL_TILES.map((tile) => (
          <Link
            key={tile.label}
            href={tile.href}
            className="group flex w-24 shrink-0 flex-col items-center rounded-md border border-[#E5E7EB] bg-white p-2 sm:p-2.5 text-center transition-all hover:border-[#0F2942] hover:shadow-sm sm:w-32"
          >
            <div className="mb-1.5 sm:mb-2 flex h-14 w-14 sm:h-20 sm:w-20 items-center justify-center bg-white">
              <Image
                src={tile.imageUrl}
                alt={tile.label}
                width={80}
                height={80}
                className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </div>
            <span className="line-clamp-1 text-[11px] sm:text-xs font-semibold text-[#111827] group-hover:text-[#0F2942]">
              {tile.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
