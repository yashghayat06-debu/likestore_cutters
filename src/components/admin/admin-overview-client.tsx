"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IndianRupee,
  ShoppingBag,
  AlertTriangle,
  Building2,
  ArrowRight,
  FileText,
  PackagePlus,
  CheckCircle2,
  Users,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/format";

export interface OverviewOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  companyName: string | null;
  gstin: string | null;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  itemCount: number;
  createdAt: string;
}

export interface LowStockVariantRow {
  id: string;
  sku: string;
  optionName: string;
  optionValue: string;
  price: number;
  mrp: number;
  stockQty: number;
  productId: string;
  productTitle: string;
  productSlug: string;
}

export interface OverviewAuditLogRow {
  id: string;
  actorEmail: string | null;
  action: string;
  entityType: string;
  createdAt: string;
}

interface AdminOverviewClientProps {
  kpis: {
    totalRevenue: number;
    paidRevenue: number;
    refundedRevenue?: number;
    ordersToday: number;
    totalOrders: number;
    totalCustomers?: number;
    lowStockCount: number;
    openRfqsCount: number;
    newRfqsCount: number;
  };
  recentOrders: OverviewOrderRow[];
  lowStockVariants: LowStockVariantRow[];
  recentAuditLogs?: OverviewAuditLogRow[];
}

function getFulfillmentBadgeVariant(status: string) {
  if (status === "DELIVERED" || status === "SHIPPED") return "inStock" as const;
  if (status === "CANCELLED") return "soldOut" as const;
  return "newArrival" as const;
}

export function AdminOverviewClient({
  kpis,
  recentOrders,
  lowStockVariants: initialLowStock,
  recentAuditLogs = [],
}: AdminOverviewClientProps) {
  const router = useRouter();
  const [variants, setVariants] = useState(initialLowStock);
  const [draftQty, setDraftQty] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialLowStock.map((v) => [v.id, String(v.stockQty)]))
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const lowStockLiveCount = variants.filter((v) => v.stockQty < 5).length;

  const updateStock = async (variant: LowStockVariantRow, nextStock: number) => {
    const safeQty = Math.max(0, Math.floor(nextStock));
    setSavingId(variant.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/variants/${variant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockQty: safeQty }),
      });
      const data = (await res.json()) as {
        variant?: { stockQty: number };
        error?: string;
      };
      if (res.ok && data.variant) {
        const updatedQty = data.variant.stockQty;
        setVariants((prev) =>
          prev.map((row) =>
            row.id === variant.id ? { ...row, stockQty: updatedQty } : row
          )
        );
        setDraftQty((prev) => ({
          ...prev,
          [variant.id]: String(updatedQty),
        }));
        setFeedback(`Updated ${variant.sku} stock to ${updatedQty} pcs.`);
        router.refresh();
      } else {
        setFeedback(data.error ?? "Failed to update stock.");
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#111827] sm:text-2xl">
            Operations Dashboard
          </h1>
          <p className="text-xs text-[#6B7280]">
            Real-time industrial CNC catalog inventory, GST order queue, and B2B RFQs
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/import">Upload (PDF / Image / CSV)</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/admin/products">Manage Products</Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-[#6B7280]">
                  Total Revenue
                </p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold text-[#111827]">
                  {formatINR(kpis.totalRevenue)}
                </p>
                <p className="mt-1 text-[11px] text-[#059669]">
                  Paid: {formatINR(kpis.paidRevenue)}
                  {typeof kpis.refundedRevenue === "number" && kpis.refundedRevenue > 0
                    ? ` · Refunded: ${formatINR(kpis.refundedRevenue)}`
                    : ""}
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#FAF6E8] text-[#D97706]">
                <IndianRupee className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-[#6B7280]">
                  Orders Today
                </p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold text-[#111827]">
                  {kpis.ordersToday}
                </p>
                <p className="mt-1 text-[11px] text-[#6B7280]">
                  Total active orders: {kpis.totalOrders}
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#ECFDF5] text-[#065F46]">
                <ShoppingBag className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-[#6B7280]">
                  Total Customers
                </p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold text-[#111827]">
                  {kpis.totalCustomers ?? 0}
                </p>
                <Link
                  href="/admin/customers"
                  className="mt-1 inline-block text-[11px] font-semibold text-[#D97706] hover:underline"
                >
                  Manage accounts →
                </Link>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#FAF6E8] text-[#111827]">
                <Users className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-[#6B7280]">
                  Low Stock Variants (&lt; 5)
                </p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold text-[#991B1B]">
                  {variants.length > 0 ? lowStockLiveCount : kpis.lowStockCount}
                </p>
                <p className="mt-1 text-[11px] text-[#92400E]">
                  Immediate warehouse restock check
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#FEE2E2] text-[#991B1B]">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-[#6B7280]">
                  Open Wholesale RFQs
                </p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold text-[#111827]">
                  {kpis.openRfqsCount}
                </p>
                <p className="mt-1 text-[11px] text-[#4B5563]">
                  New awaiting quote: {kpis.newRfqsCount}
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#FEF3C7] text-[#92400E]">
                <Building2 className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Recent Orders + Low Stock Quick-Restock */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Orders Table */}
        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#E5E7EB] py-3.5">
            <CardTitle className="text-sm font-bold">Recent Orders</CardTitle>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] hover:underline"
            >
              View All Orders
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                  <tr>
                    <th className="px-4 py-2.5">Order ID</th>
                    <th className="px-4 py-2.5">Buyer / GSTIN</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Total</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-4 py-3 font-mono font-bold text-[#111827]">
                        <div>{order.orderNumber}</div>
                        <div className="font-sans text-[11px] font-normal text-[#6B7280]">
                          {order.itemCount} item{order.itemCount > 1 ? "s" : ""}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#111827]">
                          {order.customerName}
                        </div>
                        <div className="text-[11px] text-[#6B7280]">
                          {order.gstin
                            ? `GSTIN: ${order.gstin}`
                            : order.companyName ?? "Retail B2C"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <Badge
                            variant={getFulfillmentBadgeVariant(
                              order.fulfillmentStatus
                            )}
                          >
                            {order.fulfillmentStatus}
                          </Badge>
                          <Badge variant="outline">{order.paymentStatus}</Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[#111827]">
                        {formatINR(order.totalAmount)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button variant="outline" size="sm" asChild>
                            <Link
                              href={`/admin/orders?orderNumber=${encodeURIComponent(order.orderNumber)}`}
                            >
                              Dispatch
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            title="Open GST Tax Invoice"
                          >
                            <Link
                              href={`/orders/${encodeURIComponent(order.orderNumber)}/invoice`}
                            >
                              <FileText className="h-3.5 w-3.5 text-[#111827]" />
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {recentOrders.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-xs text-[#6B7280]"
                      >
                        No orders placed yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Quick-Restock List */}
        <Card className="xl:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#E5E7EB] py-3.5">
            <CardTitle className="flex items-center gap-2 text-sm font-bold">
              <PackagePlus className="h-4 w-4 text-[#111827]" />
              Low Stock Quick-Restock
            </CardTitle>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-[#111827] hover:underline"
            >
              Full Catalog
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 p-4">
            {feedback && (
              <div className="flex items-center gap-1.5 rounded-md border border-[#10B981]/30 bg-[#ECFDF5] px-3 py-2 text-xs font-medium text-[#065F46]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            <div className="divide-y divide-[#E5E7EB]">
              {variants.map((v) => {
                const isLow = v.stockQty < 5;
                return (
                  <div
                    key={v.id}
                    className="flex flex-col gap-2 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-[#111827]">
                            {v.sku}
                          </span>
                          <Badge variant={v.stockQty === 0 ? "soldOut" : isLow ? "newArrival" : "inStock"}>
                            {v.stockQty === 0 ? "Sold out" : `${v.stockQty} left`}
                          </Badge>
                        </div>
                        <p className="mt-0.5 truncate text-xs font-medium text-[#111827]">
                          {v.productTitle}
                        </p>
                        <p className="text-[11px] text-[#6B7280]">
                          {v.optionName}: {v.optionValue} · {formatINR(v.price)}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <Input
                          type="number"
                          min={0}
                          value={draftQty[v.id] ?? String(v.stockQty)}
                          onChange={(e) =>
                            setDraftQty((prev) => ({
                              ...prev,
                              [v.id]: e.target.value,
                            }))
                          }
                          aria-label={`Stock quantity for ${v.sku}`}
                          className="h-8 w-16 px-2 text-center font-mono text-xs"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={savingId === v.id}
                          onClick={() =>
                            void updateStock(
                              v,
                              Number.parseInt(draftQty[v.id] ?? "0", 10) || 0
                            )
                          }
                        >
                          Save
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingId === v.id}
                          onClick={() => void updateStock(v, v.stockQty + 10)}
                        >
                          +10
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {variants.length === 0 && (
                <p className="py-6 text-center text-xs text-[#6B7280]">
                  All product variants are currently well stocked (10+ units).
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Admin Audit Feed */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b border-[#E5E7EB] py-3.5">
          <CardTitle className="flex items-center gap-2 text-sm font-bold">
            <Activity className="h-4 w-4 text-[#D97706]" />
            Recent Admin Audit Log
          </CardTitle>
          <Link
            href="/admin/audit-logs"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#D97706] hover:underline"
          >
            Full Audit Trail
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {recentAuditLogs.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-[#6B7280]">
              No admin events logged yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E5E7EB]">
              {recentAuditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {log.action}
                    </Badge>
                    <span className="font-semibold text-[#111827]">
                      {log.actorEmail ?? "System"}
                    </span>
                    <span className="text-[#6B7280]">on {log.entityType}</span>
                  </div>
                  <span className="text-[11px] text-[#6B7280]">
                    {new Date(log.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
