"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Boxes,
  FileSpreadsheet,
  PackageCheck,
  Building2,
  TicketPercent,
  ExternalLink,
  LogOut,
  Menu,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  {
    href: "/admin",
    label: "Dashboard Overview",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/admin/products",
    label: "Products & Variants",
    icon: Boxes,
    exact: false,
  },
  {
    href: "/admin/import",
    label: "Bulk CSV Importer",
    icon: FileSpreadsheet,
    exact: false,
  },
  {
    href: "/admin/orders",
    label: "Orders & Fulfillment",
    icon: PackageCheck,
    exact: false,
  },
  {
    href: "/admin/wholesale",
    label: "Wholesale RFQs",
    icon: Building2,
    exact: false,
  },
  {
    href: "/admin/coupons",
    label: "Coupons & Promos",
    icon: TicketPercent,
    exact: false,
  },
] as const;

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-[#0F2942] text-white">
      <div className="border-b border-white/10 px-4 py-4">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#F59E0B] font-mono text-sm font-extrabold text-[#111827]">
            LC
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-xs font-extrabold tracking-tight">
                LIKESTORE CUTTERS
              </span>
              <Badge className="shrink-0 bg-white/15 text-[10px] font-bold text-[#F59E0B] border-white/20">
                ADMIN
              </Badge>
            </div>
            <p className="text-[11px] text-white/70">Operations Console</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin Navigation">
        {NAV_ITEMS.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-xs font-semibold transition-colors",
                isActive
                  ? "bg-white text-[#0F2942] shadow-xs"
                  : "text-white/85 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive ? "text-[#0F2942]" : "text-[#F59E0B]"
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2.5">
        <div className="rounded-md bg-white/5 px-3 py-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
            <span className="truncate">{adminName}</span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-white/65">
            {adminEmail}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-white/20 px-2.5 py-2 text-[11px] font-semibold text-white/90 hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Storefront
          </Link>
          <button
            type="button"
            disabled={signingOut}
            onClick={() => void handleSignOut()}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-white/20 px-2.5 py-2 text-[11px] font-semibold text-white/90 hover:bg-white/10 disabled:opacity-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F9FAFB] text-[#111827]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E5E7EB] lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 border-r-0 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Admin Navigation</SheetTitle>
          </SheetHeader>
          {renderSidebarContent(() => setMobileOpen(false))}
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 sm:gap-3 border-b border-[#E5E7EB] bg-white px-3 py-2.5 sm:px-4 sm:py-3 lg:px-6">
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="lg:hidden"
              aria-label="Open admin menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                Jaibros Operations Portal
              </p>
              <p className="text-[11px] text-[#6B7280]">
                Inventory, Bulk CSV, GST Orders &amp; B2B RFQ Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/" className="gap-1.5 text-xs">
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">View Storefront</span>
                <span className="sm:hidden">Store</span>
              </Link>
            </Button>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
