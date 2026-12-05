"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingCart,
  User,
  Menu,
  ChevronDown,
  ChevronRight,
  PhoneCall,
  Grid2X2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";
import { TopAnnouncementBar } from "@/components/store/announcement-bar";
import { LiveSearch } from "@/components/store/live-search";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileNavDrawer } from "@/components/store/mobile-nav-drawer";
import type { BrandSummary, CategoryTreeNode } from "@/types/catalog";

interface StoreHeaderProps {
  categories: CategoryTreeNode[];
  brands: BrandSummary[];
  userName?: string | null;
  userRole?: string | null;
}

const emptySubscribe = () => () => {};

export function StoreHeader({
  categories,
  brands,
  userName = null,
  userRole = null,
}: StoreHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [brandsOpen, setBrandsOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    categories[0]?.id ?? ""
  );

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const openDrawer = useCartStore((state) => state.openDrawer);
  const totalItems = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  const activeCategory =
    categories.find((c) => c.id === activeCategoryId) ?? categories[0];

  const sortedBrands = [...brands].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  const brandGroups = sortedBrands.reduce<Record<string, BrandSummary[]>>(
    (acc, brand) => {
      const letter = brand.name.charAt(0).toUpperCase();
      if (!acc[letter]) {
        acc[letter] = [];
      }
      acc[letter].push(brand);
      return acc;
    },
    {}
  );

  return (
    <>
      <TopAnnouncementBar />

      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white shadow-xs">
        {/* Row 1: Logo + Wide Central Live Search + Account & Cart */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] text-[#111827] hover:bg-[#F3F4F6] sm:h-9 sm:w-9 lg:hidden cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0F2942] font-mono text-xs font-extrabold text-white sm:h-9 sm:w-9 sm:text-sm">
                LC
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-[13px] sm:text-lg font-extrabold tracking-tight text-[#111827] leading-none whitespace-nowrap">
                  LIKESTORE <span className="text-[#0F2942]">CUTTERS</span>
                </span>
                <span className="truncate text-[9px] font-medium uppercase tracking-wider text-[#6B7280] sm:text-[10px]">
                  Industrial CNC &amp; Tooling
                </span>
              </div>
            </Link>
          </div>

          {/* Central Live Search (Desktop) */}
          <div className="hidden flex-1 max-w-2xl px-4 lg:block">
            <LiveSearch />
          </div>

          {/* Right Actions: Admin (if ADMIN) + Login/Account + Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {userRole === "ADMIN" && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="hidden sm:inline-flex border-[#0F2942]/30 text-[#0F2942]"
              >
                <Link href="/admin">Admin</Link>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              asChild
              className="hidden sm:inline-flex"
            >
              <Link href={userName ? "/account" : "/login"}>
                <User className="h-4 w-4 text-[#0F2942]" />
                <span>{userName ? userName.split(" ")[0] : "Login / Account"}</span>
              </Link>
            </Button>

            <Button
              variant="outline"
              size="icon"
              asChild
              className="h-8 w-8 sm:hidden"
              aria-label="Account"
            >
              <Link href={userName ? "/account" : "/login"}>
                <User className="h-4 w-4 text-[#0F2942]" />
              </Link>
            </Button>

            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={openDrawer}
              className="relative h-8 px-2.5 sm:h-8 sm:px-3"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="rounded-full bg-[#F59E0B] px-1.5 py-0.5 text-[10px] font-extrabold text-[#111827]">
                {mounted ? totalItems : 0}
              </span>
            </Button>
          </div>
        </div>

        {/* Mobile Live Search Row (390px) */}
        <div className="border-t border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 lg:hidden">
          <LiveSearch />
        </div>

        {/* Row 2: Desktop Primary Nav Bar */}
        <nav
          className="relative hidden border-t border-[#E5E7EB] bg-[#0F2942] text-white lg:block"
          aria-label="Primary Navigation"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4">
            <ul className="flex items-center gap-0.5 text-xs font-semibold">
              {/* Shop Mega Menu Trigger */}
              <li
                onMouseEnter={() => {
                  setMegaMenuOpen(true);
                  setBrandsOpen(false);
                }}
                onMouseLeave={() => setMegaMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMegaMenuOpen((prev) => !prev);
                    setBrandsOpen(false);
                  }}
                  aria-expanded={megaMenuOpen}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 transition-colors cursor-pointer ${
                    megaMenuOpen
                      ? "bg-[#16324F] text-[#F59E0B]"
                      : "hover:bg-[#16324F]"
                  }`}
                >
                  <Grid2X2 className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Shop</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {/* Full-Width Multi-Column Mega Menu */}
                {megaMenuOpen && activeCategory && (
                  <div className="absolute left-0 right-0 top-full z-50 border-b border-[#E5E7EB] bg-white text-[#111827] shadow-2xl">
                    <div className="mx-auto grid max-w-7xl grid-cols-12">
                      {/* Left Rail: Top Categories */}
                      <div className="col-span-3 border-r border-[#E5E7EB] bg-[#F9FAFB] py-2">
                        {categories.map((cat) => {
                          const isSelected = cat.id === activeCategory.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onMouseEnter={() => setActiveCategoryId(cat.id)}
                              onClick={() => setActiveCategoryId(cat.id)}
                              className={`flex w-full items-center justify-between px-4 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-white text-[#0F2942] border-l-4 border-[#0F2942]"
                                  : "text-[#374151] hover:bg-white/70"
                              }`}
                            >
                              <span>{cat.name}</span>
                              <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
                            </button>
                          );
                        })}
                      </div>

                      {/* Right Columns: Subcategories + Go to [Category] */}
                      <div className="col-span-9 p-6">
                        <div className="mb-4 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded border border-[#E5E7EB] bg-white p-1">
                              <Image
                                src={activeCategory.imageUrl}
                                alt={activeCategory.name}
                                width={40}
                                height={40}
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-[#111827]">
                                {activeCategory.name}
                              </h3>
                              <p className="text-[11px] text-[#6B7280]">
                                Precision industrial tooling &amp; spares
                              </p>
                            </div>
                          </div>

                          <Link
                            href={`/collections/${activeCategory.slug}`}
                            onClick={() => setMegaMenuOpen(false)}
                            className="inline-flex items-center gap-1 rounded bg-[#0F2942] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#16324F]"
                          >
                            Go to {activeCategory.name}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          {activeCategory.children.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/collections/${sub.slug}`}
                              onClick={() => setMegaMenuOpen(false)}
                              className="group flex items-center gap-3 rounded-md border border-[#E5E7EB] bg-white p-2.5 transition-all hover:border-[#0F2942] hover:shadow-xs"
                            >
                              <div className="h-11 w-11 shrink-0 rounded border border-[#F3F4F6] bg-white p-1">
                                <Image
                                  src={sub.imageUrl}
                                  alt={sub.name}
                                  width={44}
                                  height={44}
                                  className="h-full w-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-[#111827] group-hover:text-[#0F2942]">
                                  {sub.name}
                                </p>
                                <p className="text-[10px] text-[#6B7280]">
                                  Browse tools →
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </li>

              <li>
                <Link
                  href="/deals"
                  className="inline-block px-3 py-2.5 transition-colors hover:bg-[#16324F] hover:text-[#F59E0B]"
                >
                  Deals
                </Link>
              </li>

              <li>
                <Link
                  href="/wholesale"
                  className="inline-block px-3 py-2.5 transition-colors hover:bg-[#16324F] hover:text-[#F59E0B]"
                >
                  Wholesale
                </Link>
              </li>

              {/* Brands A-Z Dropdown */}
              <li
                className="relative"
                onMouseEnter={() => {
                  setBrandsOpen(true);
                  setMegaMenuOpen(false);
                }}
                onMouseLeave={() => setBrandsOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setBrandsOpen((prev) => !prev);
                    setMegaMenuOpen(false);
                  }}
                  aria-expanded={brandsOpen}
                  className={`inline-flex items-center gap-1 px-3 py-2.5 transition-colors cursor-pointer ${
                    brandsOpen
                      ? "bg-[#16324F] text-[#F59E0B]"
                      : "hover:bg-[#16324F]"
                  }`}
                >
                  <span>Brands</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {brandsOpen && (
                  <div className="absolute left-0 top-full z-50 w-[520px] rounded-b-md border border-[#E5E7EB] bg-white p-5 text-[#111827] shadow-2xl">
                    <div className="mb-3 flex items-center justify-between border-b border-[#E5E7EB] pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                        Authorized Brands Directory (A–Z)
                      </span>
                      <Link
                        href="/brands"
                        onClick={() => setBrandsOpen(false)}
                        className="text-[11px] font-semibold text-[#0F2942] hover:underline"
                      >
                        View All ({sortedBrands.length}) →
                      </Link>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      {Object.entries(brandGroups).map(([letter, items]) => (
                        <div key={letter} className="space-y-1">
                          <p className="font-mono text-[11px] font-extrabold text-[#F59E0B]">
                            {letter}
                          </p>
                          <ul className="space-y-1">
                            {items.map((brand) => (
                              <li key={brand.id}>
                                <Link
                                  href={`/brands/${brand.slug}`}
                                  onClick={() => setBrandsOpen(false)}
                                  className="block rounded px-1.5 py-0.5 text-xs font-medium text-[#111827] hover:bg-[#F3F4F6] hover:text-[#0F2942]"
                                >
                                  {brand.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </li>

              <li>
                <Link
                  href="/collections/new-arrivals"
                  className="inline-block px-3 py-2.5 transition-colors hover:bg-[#16324F] hover:text-[#F59E0B]"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-fee"
                  className="inline-block px-3 py-2.5 transition-colors hover:bg-[#16324F] hover:text-[#F59E0B]"
                >
                  Delivery
                </Link>
              </li>
              <li>
                <Link
                  href="/track-order"
                  className="inline-block px-3 py-2.5 transition-colors hover:bg-[#16324F] hover:text-[#F59E0B]"
                >
                  Track your Order
                </Link>
              </li>
              <li>
                <Link
                  href="/about-us"
                  className="inline-block px-3 py-2.5 transition-colors hover:bg-[#16324F] hover:text-[#F59E0B]"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact-us"
                  className="inline-block px-3 py-2.5 transition-colors hover:bg-[#16324F] hover:text-[#F59E0B]"
                >
                  Contact Us
                </Link>
              </li>
            </ul>

            <a
              href="tel:+911145008800"
              className="inline-flex items-center gap-1.5 rounded bg-[#1E3A5F] px-3 py-1.5 text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#16324F]"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Call us
            </a>
          </div>
        </nav>
      </header>

      <MobileNavDrawer
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        categories={categories}
        brands={brands}
        userName={userName}
      />

      <CartDrawer />
    </>
  );
}
