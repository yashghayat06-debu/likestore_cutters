"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  ChevronLeft,
  PhoneCall,
  Layers,
  Tag,
  Factory,
  Truck,
  PackageSearch,
  Info,
  Mail,
  Sparkles,
  User,
  Heart,
  BookOpen,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { BrandSummary, CategoryTreeNode } from "@/types/catalog";

interface MobileNavDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CategoryTreeNode[];
  brands: BrandSummary[];
  userName: string | null;
  phone?: string;
}

type DrawerView =
  | { level: "root" }
  | { level: "shop" }
  | { level: "category"; category: CategoryTreeNode }
  | { level: "brands" };

export function MobileNavDrawer({
  open,
  onOpenChange,
  categories,
  brands,
  userName,
  phone = "+91-9611025054",
}: MobileNavDrawerProps) {
  const [view, setView] = useState<DrawerView>({ level: "root" });

  const closeAndReset = () => {
    onOpenChange(false);
    setView({ level: "root" });
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) {
          setView({ level: "root" });
        }
      }}
    >
      <SheetContent side="left" className="w-full max-w-xs p-0">
        <SheetHeader className="bg-[#FFD400] pr-10 text-[#111827]">
          <SheetTitle className="text-left font-black text-[#111827]">
            LIKEDESIGN CUTTERS
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          {view.level === "root" && (
            <div className="divide-y divide-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setView({ level: "shop" })}
                className="flex w-full items-center justify-between px-4 py-3.5 text-sm font-bold text-[#111827] hover:bg-[#FAF6E8] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Layers className="h-4 w-4 text-[#111827]" />
                  Shop by Category
                </span>
                <ChevronRight className="h-4 w-4 text-[#6B7280]" />
              </button>

              <button
                type="button"
                onClick={() => setView({ level: "brands" })}
                className="flex w-full items-center justify-between px-4 py-3.5 text-sm font-bold text-[#111827] hover:bg-[#FAF6E8] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Tag className="h-4 w-4 text-[#111827]" />
                  Brands (A–Z)
                </span>
                <ChevronRight className="h-4 w-4 text-[#6B7280]" />
              </button>

              <Link
                href="/deals"
                onClick={closeAndReset}
                className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <Tag className="h-4 w-4 text-[#D97706]" />
                Deals &amp; Bulk Offers
              </Link>
              <Link
                href="/wholesale"
                onClick={closeAndReset}
                className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <Factory className="h-4 w-4 text-[#111827]" />
                Wholesale RFQ
              </Link>
              <Link
                href="/collections/new-arrivals"
                onClick={closeAndReset}
                className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <Sparkles className="h-4 w-4 text-[#D97706]" />
                New Arrivals
              </Link>
              <Link
                href="/wishlist"
                onClick={closeAndReset}
                className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <Heart className="h-4 w-4 text-[#111827]" />
                Saved Wishlist
              </Link>
              <Link
                href="/shipping-fee"
                onClick={closeAndReset}
                className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <Truck className="h-4 w-4 text-[#111827]" />
                Delivery &amp; Shipping Fee
              </Link>
              <Link
                href="/track-order"
                onClick={closeAndReset}
                className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <PackageSearch className="h-4 w-4 text-[#111827]" />
                Track your Order
              </Link>
              <Link
                href="/blog"
                onClick={closeAndReset}
                className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <BookOpen className="h-4 w-4 text-[#111827]" />
                CNC Tech Guides
              </Link>
              <Link
                href="/about-us"
                onClick={closeAndReset}
                className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <Info className="h-4 w-4 text-[#111827]" />
                About Us
              </Link>
              <Link
                href="/contact-us"
                onClick={closeAndReset}
                className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <Mail className="h-4 w-4 text-[#111827]" />
                Contact Us
              </Link>
              <Link
                href={userName ? "/account" : "/login"}
                onClick={closeAndReset}
                className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <User className="h-4 w-4 text-[#111827]" />
                {userName ? `Account (${userName})` : "Customer Login / Register"}
              </Link>
              <a
                href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                className="flex items-center gap-2.5 bg-[#FAF6E8] px-4 py-3.5 text-sm font-bold text-[#111827]"
              >
                <PhoneCall className="h-4 w-4" />
                Call us: {phone}
              </a>
            </div>
          )}

          {view.level === "shop" && (
            <div className="divide-y divide-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setView({ level: "root" })}
                className="flex w-full items-center gap-2 bg-[#FAF6E8] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#111827] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Back to Menu
              </button>
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between">
                  <Link
                    href={`/collections/${cat.slug}`}
                    onClick={closeAndReset}
                    className="flex-1 px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
                  >
                    {cat.name}
                  </Link>
                  {cat.children.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setView({ level: "category", category: cat })}
                      className="border-l border-[#E5E7EB] px-3.5 py-3 text-[#4B5563] hover:bg-[#F3F4F6] cursor-pointer"
                      aria-label={`Open ${cat.name} subcategories`}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {view.level === "category" && (
            <div className="divide-y divide-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setView({ level: "shop" })}
                className="flex w-full items-center gap-2 bg-[#FAF6E8] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#111827] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Back to Shop ({view.category.name})
              </button>
              <Link
                href={`/collections/${view.category.slug}`}
                onClick={closeAndReset}
                className="block bg-[#FFFDF2] px-4 py-3 text-xs font-bold text-[#111827]"
              >
                Go to {view.category.name} →
              </Link>
              {view.category.children.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/collections/${sub.slug}`}
                  onClick={closeAndReset}
                  className="block px-4 py-3 text-sm text-[#111827] hover:bg-[#F9FAFB]"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}

          {view.level === "brands" && (
            <div className="divide-y divide-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setView({ level: "root" })}
                className="flex w-full items-center gap-2 bg-[#FAF6E8] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#111827] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Back to Menu
              </button>
              <Link
                href="/brands"
                onClick={closeAndReset}
                className="block bg-[#FFFDF2] px-4 py-3 text-xs font-bold text-[#111827]"
              >
                View All Brands Directory (A–Z) →
              </Link>
              {brands.map((brand) => (
                <Link
                  key={brand.id}
                  href={`/brands/${brand.slug}`}
                  onClick={closeAndReset}
                  className="flex items-center justify-between px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
                >
                  <span>{brand.name}</span>
                  <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
