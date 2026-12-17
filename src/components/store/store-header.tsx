"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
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
  Heart,
  Shield,
} from "lucide-react";
import { useCartStore, type CartItem } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { TopAnnouncementBar } from "@/components/store/announcement-bar";
import { LiveSearch } from "@/components/store/live-search";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileNavDrawer } from "@/components/store/mobile-nav-drawer";
import type { ShippingConfig } from "@/lib/gst";
import type { BrandSummary, CategoryTreeNode } from "@/types/catalog";

interface StoreHeaderProps {
  categories: CategoryTreeNode[];
  brands: BrandSummary[];
  userName?: string | null;
  userRole?: string | null;
  announcementText?: string;
  announcementCode?: string;
  phone?: string;
  shippingConfig?: ShippingConfig;
  warehouseState?: string;
}

const emptySubscribe = () => () => {};

export function StoreHeader({
  categories,
  brands,
  userName = null,
  userRole = null,
  announcementText,
  announcementCode,
  phone = "+91-9611025054",
  shippingConfig,
  warehouseState,
}: StoreHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [brandsOpen, setBrandsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    categories[0]?.id ?? ""
  );
  const navRef = useRef<HTMLElement>(null);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const openDrawer = useCartStore((state) => state.openDrawer);
  const setAuthenticated = useCartStore((state) => state.setAuthenticated);
  const hydrateFromServer = useCartStore((state) => state.hydrateFromServer);
  const totalItems = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const wishlistCount = useWishlistStore((state) => state.productIds.length);
  const setWishlistIds = useWishlistStore((state) => state.setProductIds);
  const clearWishlist = useWishlistStore((state) => state.clearWishlist);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMegaMenuOpen(false);
        setBrandsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaMenuOpen(false);
        setBrandsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  useEffect(() => {
    const isAuth = Boolean(userName);
    setAuthenticated(isAuth);
    if (!isAuth) {
      clearWishlist();
      return;
    }

    let cancelled = false;
    Promise.all([
      fetch("/api/cart").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/wishlist").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([cartData, wishData]) => {
        if (cancelled) return;
        const cData = cartData as {
          authenticated?: boolean;
          items?: CartItem[];
          couponCode?: string | null;
        } | null;
        if (cData?.authenticated && Array.isArray(cData.items)) {
          hydrateFromServer(cData.items, cData.couponCode ?? null);
        }
        const wData = wishData as {
          authenticated?: boolean;
          productIds?: string[];
        } | null;
        if (wData?.authenticated && Array.isArray(wData.productIds)) {
          setWishlistIds(wData.productIds);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [userName, setAuthenticated, hydrateFromServer, setWishlistIds, clearWishlist]);

  const activeCategory =
    categories.find((c) => c.id === activeCategoryId) ?? categories[0];

  const sortedBrands = [...brands].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  const brandGroups = sortedBrands.reduce<Record<string, BrandSummary[]>>(
    (acc, brand) => {
      const letter = brand.name.charAt(0).toUpperCase();
      if (!acc[letter]) acc[letter] = [];
      acc[letter].push(brand);
      return acc;
    },
    {}
  );

  const displayAccountLabel = userName
    ? userRole === "ADMIN"
      ? "Admin"
      : userName.split(" ")[0]
    : "Account";

  return (
    <>
      <TopAnnouncementBar text={announcementText} code={announcementCode} />

      <header
        className={`sticky top-0 z-40 bg-white transition-shadow ${
          scrolled ? "shadow-md border-b border-[#E5E7EB]" : "border-b border-[#E5E7EB]"
        }`}
      >
        {/* Row 1: Logo + Wide Central Search + Wishlist, Account, Cart */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-2.5 py-2.5 sm:gap-4 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] text-[#111827] hover:bg-[#F3F4F6] lg:hidden cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <Link href="/" className="flex min-w-0 items-center gap-2 group">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFD400] border border-[#EAB308] font-mono text-[11px] font-black text-[#111827] shadow-xs transition-transform group-hover:scale-105 sm:h-10 sm:w-10 sm:text-sm">
                LC
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="text-[13px] sm:text-xl font-black tracking-tight text-[#111827] leading-none whitespace-nowrap">
                  LIKEDESIGN <span className="text-[#D97706]">CUTTERS</span>
                </span>
                <span className="truncate text-[8.5px] font-semibold uppercase tracking-wider text-[#6B7280] sm:text-[10px] sm:tracking-widest">
                  {scrolled
                    ? "Precision CNC Tooling"
                    : "Industrial CNC Tooling"}
                </span>
              </div>
            </Link>
          </div>

          {/* Central Live Search (Desktop) */}
          <div className="hidden flex-1 max-w-2xl px-2 lg:block">
            <LiveSearch />
          </div>

          {/* Right Icons: Admin (if admin), Wishlist, Account, Cart */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {userRole === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#111827] bg-[#111827] px-3 py-1.5 text-xs font-bold text-[#FFD400] hover:bg-black"
              >
                <Shield className="h-3.5 w-3.5" />
                Console
              </Link>
            )}

            <Link
              href="/wishlist"
              className="relative inline-flex h-8 w-8 sm:h-9 sm:w-auto items-center justify-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white sm:px-3 text-xs font-semibold text-[#111827] hover:border-[#111827] hover:bg-[#FAF6E8]"
              aria-label="Wishlist"
            >
              <Heart className="h-4 w-4 text-[#111827]" />
              <span className="hidden xl:inline">Wishlist</span>
              {mounted && wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 sm:static flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FFD400] px-1 text-[10px] font-extrabold text-[#111827]">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href={userName ? "/account" : "/login"}
              className="inline-flex h-8 w-8 sm:h-9 sm:w-auto items-center justify-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white sm:px-3.5 text-xs font-semibold text-[#111827] hover:border-[#111827] hover:bg-[#FAF6E8]"
              aria-label="Account"
            >
              <User className="h-4 w-4 text-[#111827]" />
              <span className="hidden sm:inline max-w-[96px] truncate">
                {displayAccountLabel}
              </span>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex h-8 sm:h-9 items-center gap-1 rounded-full bg-[#111827] px-2.5 sm:px-4 text-xs font-bold text-white transition-colors hover:bg-black cursor-pointer"
              aria-label="Open cart"
            >
              <ShoppingCart className="h-4 w-4 text-[#FFD400]" />
              <span className="hidden sm:inline">Cart</span>
              <span className="rounded-full bg-[#FFD400] px-1.5 py-0.5 text-[10px] font-black text-[#111827] leading-none">
                {mounted ? totalItems : 0}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar Row */}
        <div className="border-t border-[#E5E7EB] bg-white px-3 py-2 lg:hidden">
          <LiveSearch />
        </div>

        {/* Row 2: Secondary Nav Bar matching Jaibros Layout */}
        <nav
          ref={navRef}
          className="relative hidden border-t border-[#E5E7EB] bg-white text-[#111827] lg:block"
          aria-label="Primary Navigation"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4">
            <ul className="flex items-center gap-1 text-xs font-bold">
              {/* Shop Mega Menu Trigger (Click AND Hover) */}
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
                      ? "bg-[#FFD400] text-[#111827]"
                      : "hover:bg-[#FAF6E8]"
                  }`}
                >
                  <Grid2X2 className="h-3.5 w-3.5 text-[#111827]" />
                  <span>Shop</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {megaMenuOpen && activeCategory && (
                  <div className="absolute left-0 right-0 top-full z-50 border-t border-b border-[#E5E7EB] bg-white text-[#111827] shadow-2xl">
                    <div className="mx-auto grid max-w-7xl grid-cols-12">
                      <div className="col-span-3 border-r border-[#E5E7EB] bg-[#FAF6E8]/70 py-2">
                        {categories.map((cat) => {
                          const isSelected = cat.id === activeCategory.id;
                          return (
                            <div
                              key={cat.id}
                              onMouseEnter={() => setActiveCategoryId(cat.id)}
                              className={`flex items-center justify-between transition-colors ${
                                isSelected
                                  ? "bg-white text-[#111827] border-l-4 border-[#FFD400]"
                                  : "text-[#374151] hover:bg-white/80"
                              }`}
                            >
                              <Link
                                href={`/collections/${cat.slug}`}
                                onClick={() => setMegaMenuOpen(false)}
                                className="flex-1 px-4 py-2 text-left text-xs font-semibold"
                              >
                                {cat.name}
                              </Link>
                              <button
                                type="button"
                                onClick={() => setActiveCategoryId(cat.id)}
                                className="px-3 py-2 text-[#6B7280] cursor-pointer"
                                aria-label={`Preview ${cat.name}`}
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      <div className="col-span-9 p-6">
                        <div className="mb-4 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-11 rounded-md border border-[#E5E7EB] bg-[#FAF6E8] p-1">
                              <Image
                                src={activeCategory.imageUrl}
                                alt={activeCategory.name}
                                width={44}
                                height={44}
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <div>
                              <h3 className="text-sm font-extrabold text-[#111827]">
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
                            className="inline-flex items-center gap-1 rounded-full bg-[#FFD400] px-3.5 py-1.5 text-xs font-bold text-[#111827] hover:bg-[#F2C600]"
                          >
                            Go to {activeCategory.name}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>

                        <div className="grid grid-cols-3 gap-3.5">
                          {activeCategory.children.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/collections/${sub.slug}`}
                              onClick={() => setMegaMenuOpen(false)}
                              className="group flex items-center gap-3 rounded-md border border-[#E5E7EB] bg-white p-2.5 transition-all hover:border-[#FFD400] hover:bg-[#FFFDF2] hover:shadow-xs"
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
                                <p className="truncate text-xs font-bold text-[#111827]">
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
                  className="inline-block px-3 py-2.5 transition-colors hover:bg-[#FAF6E8]"
                >
                  Deals
                </Link>
              </li>

              <li>
                <Link
                  href="/wholesale"
                  className="inline-block px-3 py-2.5 transition-colors hover:bg-[#FAF6E8]"
                >
                  Wholesale
                </Link>
              </li>

              {/* Brands Dropdown (Click AND Hover) */}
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
                    brandsOpen ? "bg-[#FFD400] text-[#111827]" : "hover:bg-[#FAF6E8]"
                  }`}
                >
                  <span>Brands</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {brandsOpen && (
                  <div className="absolute left-0 top-full z-50 w-[520px] rounded-b-md border border-[#E5E7EB] bg-white p-5 text-[#111827] shadow-2xl">
                    <div className="mb-3 flex items-center justify-between border-b border-[#E5E7EB] pb-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#111827]">
                        Authorized Brands Directory (A–Z)
                      </span>
                      <Link
                        href="/brands"
                        onClick={() => setBrandsOpen(false)}
                        className="text-[11px] font-bold text-[#111827] hover:underline"
                      >
                        View All ({sortedBrands.length}) →
                      </Link>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      {Object.entries(brandGroups).map(([letter, items]) => (
                        <div key={letter} className="space-y-1">
                          <p className="font-mono text-[11px] font-extrabold text-[#D97706]">
                            {letter}
                          </p>
                          <ul className="space-y-1">
                            {items.map((brand) => (
                              <li key={brand.id}>
                                <Link
                                  href={`/brands/${brand.slug}`}
                                  onClick={() => setBrandsOpen(false)}
                                  className="block rounded px-1.5 py-0.5 text-xs font-medium text-[#111827] hover:bg-[#FAF6E8]"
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
                  className="inline-block px-3 py-2.5 transition-colors hover:bg-[#FAF6E8]"
                >
                  New Arrivals
                </Link>
              </li>
            </ul>

            {/* Right Utility Nav Links + Yellow-Bordered Call Us Pill */}
            <div className="flex items-center gap-4 text-xs font-medium text-[#4B5563]">
              <Link href="/shipping-fee" className="hover:text-[#111827]">
                Delivery
              </Link>
              <Link href="/track-order" className="hover:text-[#111827]">
                Track your Order
              </Link>
              <Link href="/about-us" className="hover:text-[#111827]">
                About Us
              </Link>
              <Link href="/contact-us" className="hover:text-[#111827]">
                Contact Us
              </Link>
              <a
                href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#FFD400] bg-[#FFFDF2] px-3.5 py-1 text-xs font-bold text-[#111827] transition-colors hover:bg-[#FFD400]"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Call us
              </a>
            </div>
          </div>
        </nav>
      </header>

      <MobileNavDrawer
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        categories={categories}
        brands={brands}
        userName={userName}
        phone={phone}
      />

      <CartDrawer
        shippingConfig={shippingConfig}
        warehouseState={warehouseState}
      />
    </>
  );
}
