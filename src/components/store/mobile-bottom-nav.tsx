"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, ShoppingCart, User } from "lucide-react";
import { useCartStore } from "@/store/cart-store";

interface MobileBottomNavProps {
  userName?: string | null;
  userRole?: string | null;
}

const emptySubscribe = () => () => {};

export function MobileBottomNav({
  userName = null,
  userRole = null,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const openDrawer = useCartStore((state) => state.openDrawer);
  const totalItems = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  const isCatalogActive =
    pathname.startsWith("/collections") ||
    pathname.startsWith("/categories") ||
    pathname.startsWith("/brands") ||
    pathname.startsWith("/deals") ||
    pathname.startsWith("/products");

  const isAccountActive =
    pathname.startsWith("/account") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/track-order");

  const accountLabel = userName
    ? userRole === "ADMIN"
      ? "Account"
      : userName.split(" ")[0]
    : "Account";

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E5E7EB] bg-white/95 backdrop-blur-md shadow-[0_-4px_16px_rgba(0,0,0,0.08)] pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
    >
      <div className="mx-auto grid h-14 max-w-lg grid-cols-5 items-stretch">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
            pathname === "/"
              ? "text-[#111827]"
              : "text-[#6B7280] hover:text-[#111827]"
          }`}
        >
          <Home
            className={`h-4 w-4 ${pathname === "/" ? "text-[#D97706]" : ""}`}
          />
          <span>Home</span>
        </Link>

        <Link
          href="/collections/all"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
            isCatalogActive
              ? "text-[#111827]"
              : "text-[#6B7280] hover:text-[#111827]"
          }`}
        >
          <LayoutGrid
            className={`h-4 w-4 ${isCatalogActive ? "text-[#D97706]" : ""}`}
          />
          <span>Catalog</span>
        </Link>

        <Link
          href="/search"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
            pathname.startsWith("/search")
              ? "text-[#111827]"
              : "text-[#6B7280] hover:text-[#111827]"
          }`}
        >
          <Search
            className={`h-4 w-4 ${
              pathname.startsWith("/search") ? "text-[#D97706]" : ""
            }`}
          />
          <span>Search</span>
        </Link>

        <button
          type="button"
          onClick={openDrawer}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-[#6B7280] transition-colors hover:text-[#111827] cursor-pointer"
          aria-label="Open shopping cart"
        >
          <span className="relative inline-flex">
            <ShoppingCart className="h-4 w-4" />
            {mounted && totalItems > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FFD400] px-1 text-[9px] font-black leading-none text-[#111827]">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </span>
          <span>Cart</span>
        </button>

        <Link
          href={userName ? "/account" : "/login"}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
            isAccountActive
              ? "text-[#111827]"
              : "text-[#6B7280] hover:text-[#111827]"
          }`}
        >
          <User
            className={`h-4 w-4 ${isAccountActive ? "text-[#D97706]" : ""}`}
          />
          <span className="max-w-[56px] truncate">{accountLabel}</span>
        </Link>
      </div>
    </nav>
  );
}
