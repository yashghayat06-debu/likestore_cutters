"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Building2,
  CreditCard,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Tag,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  {
    href: "/admin",
    label: "Overview & Analytics",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/admin/products",
    label: "Products & Inventory",
    icon: Package,
    exact: false,
  },
  {
    href: "/admin/categories",
    label: "Categories & Brands",
    icon: FolderTree,
    exact: false,
  },
  {
    href: "/admin/import",
    label: "Bulk Import (PDF / CSV)",
    icon: UploadCloud,
    exact: false,
  },
  {
    href: "/admin/orders",
    label: "Orders & Refunds",
    icon: ShoppingBag,
    exact: false,
  },
  {
    href: "/admin/transactions",
    label: "Payment Ledger",
    icon: CreditCard,
    exact: false,
  },
  {
    href: "/admin/customers",
    label: "Customers",
    icon: Users,
    exact: false,
  },
  {
    href: "/admin/coupons",
    label: "Coupons & Promos",
    icon: Tag,
    exact: false,
  },
  {
    href: "/admin/wholesale",
    label: "RFQs & Support Tickets",
    icon: Building2,
    exact: false,
  },
  {
    href: "/admin/settings",
    label: "Banners & Store Settings",
    icon: Settings,
    exact: false,
  },
  {
    href: "/admin/audit-logs",
    label: "Audit Logs",
    icon: Activity,
    exact: false,
  },
];

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-[#111827] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <Link
          href="/admin"
          onClick={() => setSidebarOpen(false)}
          className="flex flex-col"
        >
          <span className="text-base font-extrabold tracking-tight text-white">
            Likedesign <span className="text-[#FFD400]">Cutters</span>
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF]">
            Admin Command Center
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded p-1 text-white/70 hover:text-white cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[#FFD400] text-[#111827] shadow-xs"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? "text-[#111827]" : "text-[#FFD400]"
                }`}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3 text-xs">
        <div className="rounded-lg bg-white/5 px-3 py-2.5 space-y-0.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white truncate">{adminName}</span>
            <Badge className="bg-[#FFD400] text-[#111827] text-[9px] px-1.5 py-0">
              ADMIN
            </Badge>
          </div>
          <p className="truncate text-[10px] text-white/60">{adminEmail}</p>
        </div>

        <Link
          href="/"
          className="flex items-center justify-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-[11px] font-semibold text-white hover:bg-white/10 transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Open Storefront
        </Link>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void handleLogout()}
          className="w-full justify-start gap-2 text-xs text-red-300 hover:bg-red-500/15 hover:text-red-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out Admin
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#F3F4F6]">
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#E5E7EB]">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E5E7EB] bg-white px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded border border-[#E5E7EB] p-1.5 text-[#111827] hover:bg-[#FAF6E8] cursor-pointer"
              aria-label="Open admin sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#111827]">
                Likedesign Cutters Operations Portal
              </p>
              <p className="text-[11px] text-[#6B7280]">
                Real-time PostgreSQL-ready catalog, GST billing &amp; dispatch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/products">Catalog</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/admin/orders">Orders</Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 min-w-0">{children}</main>
      </div>
    </div>
  );
}
