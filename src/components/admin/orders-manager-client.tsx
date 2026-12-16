"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Truck,
  FileText,
  PackageCheck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatINR, safeJsonParse } from "@/lib/format";
import { formatPaymentMethodLabel } from "@/lib/payment-constants";
import type { ShippingAddressSnapshot } from "@/types/catalog";

export interface AdminOrderItem {
  id: string;
  titleSnapshot: string;
  variantSnapshot: string;
  skuSnapshot: string;
  hsnSnapshot: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface AdminOrderPayment {
  id: string;
  provider: string;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  status: string;
  method: string | null;
}

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddressJson: string;
  companyName: string | null;
  gstin: string | null;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  refundedAmount?: number;
  paymentMethod: string;
  paymentStatus:
    | "PENDING"
    | "PAID"
    | "FAILED"
    | "REFUNDED"
    | "PARTIALLY_REFUNDED";
  fulfillmentStatus:
    | "PENDING_PAYMENT"
    | "CONFIRMED"
    | "PACKED"
    | "SHIPPED"
    | "DELIVERED"
    | "CANCELLED";
  courierName: string | null;
  awbNumber: string | null;
  couponCode: string | null;
  createdAt: string;
  payments?: AdminOrderPayment[];
  items: AdminOrderItem[];
}

interface OrdersManagerClientProps {
  initialOrders: AdminOrderRow[];
  initialOrderNumber?: string | null;
}

const COURIER_PRESETS = ["BlueDart", "Delhivery", "DTDC", "BlueDart Industrial Surface"];

function getFulfillmentBadge(status: string) {
  if (status === "DELIVERED" || status === "SHIPPED") return "inStock" as const;
  if (status === "CANCELLED") return "soldOut" as const;
  return "newArrival" as const;
}

function getPaymentBadge(status: string) {
  if (status === "PAID") return "inStock" as const;
  if (status === "FAILED") return "soldOut" as const;
  return "newArrival" as const;
}

export function OrdersManagerClient({
  initialOrders,
  initialOrderNumber = null,
}: OrdersManagerClientProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);
  const [query, setQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [fulfillmentFilter, setFulfillmentFilter] = useState("ALL");

  const initialMatch = initialOrderNumber
    ? initialOrders.find((o) => o.orderNumber === initialOrderNumber) ?? null
    : null;

  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(
    initialMatch
  );
  const [draftStatus, setDraftStatus] = useState<
    AdminOrderRow["fulfillmentStatus"]
  >(initialMatch?.fulfillmentStatus ?? "CONFIRMED");
  const [draftPaymentStatus, setDraftPaymentStatus] = useState<
    AdminOrderRow["paymentStatus"]
  >(initialMatch?.paymentStatus ?? "PENDING");
  const [draftCourier, setDraftCourier] = useState(
    initialMatch?.courierName ?? ""
  );
  const [draftAwb, setDraftAwb] = useState(initialMatch?.awbNumber ?? "");
  const [saving, setSaving] = useState(false);
  const [refundAmount, setRefundAmount] = useState(
    initialMatch
      ? String(
          Math.max(
            0,
            initialMatch.totalAmount - (initialMatch.refundedAmount ?? 0)
          )
        )
      : ""
  );
  const [refundReason, setRefundReason] = useState("");
  const [restockItems, setRestockItems] = useState(false);
  const [refundBusy, setRefundBusy] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (paymentFilter !== "ALL" && o.paymentStatus !== paymentFilter) {
        return false;
      }
      if (
        fulfillmentFilter !== "ALL" &&
        o.fulfillmentStatus !== fulfillmentFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerPhone.includes(q) ||
        (o.awbNumber?.toLowerCase().includes(q) ?? false) ||
        (o.gstin?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [orders, query, paymentFilter, fulfillmentFilter]);

  const openOrderDrawer = (order: AdminOrderRow) => {
    setSelectedOrder(order);
    setDraftStatus(order.fulfillmentStatus);
    setDraftPaymentStatus(order.paymentStatus);
    setDraftCourier(order.courierName ?? "");
    setDraftAwb(order.awbNumber ?? "");
    const remaining = Math.max(0, order.totalAmount - (order.refundedAmount ?? 0));
    setRefundAmount(remaining > 0 ? String(remaining) : "");
    setRefundReason("");
    setRestockItems(false);
    setDrawerError(null);
  };

  const handleProcessRefund = async () => {
    if (!selectedOrder) return;
    const amt = Number(refundAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setDrawerError("Enter a valid positive refund amount in INR.");
      return;
    }
    if (refundReason.trim().length < 3) {
      setDrawerError("Enter a clear reason for issuing this refund.");
      return;
    }

    setRefundBusy(true);
    setDrawerError(null);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amt,
          reason: refundReason.trim(),
          restockItems,
        }),
      });
      const data = (await res.json()) as {
        order?: AdminOrderRow;
        gatewayMode?: string;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setDrawerError(data.error ?? "Failed to process refund.");
        return;
      }

      const updatedOrder: AdminOrderRow = {
        ...selectedOrder,
        paymentStatus: data.order.paymentStatus,
        fulfillmentStatus: data.order.fulfillmentStatus,
        refundedAmount: data.order.refundedAmount,
      };
      setOrders((prev) =>
        prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
      );
      setSelectedOrder(updatedOrder);
      setDraftPaymentStatus(updatedOrder.paymentStatus);
      setDraftStatus(updatedOrder.fulfillmentStatus);
      setRefundReason("");
      setToast(
        `Refunded ${formatINR(amt)} on ${updatedOrder.orderNumber} (${data.gatewayMode ?? "processed"}).`
      );
      router.refresh();
    } catch {
      setDrawerError("Network error while processing refund.");
    } finally {
      setRefundBusy(false);
    }
  };

  const handleVerifyPaymentAndConfirm = async () => {
    if (!selectedOrder) return;
    setSaving(true);
    setDrawerError(null);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentStatus: "PAID",
          fulfillmentStatus:
            selectedOrder.fulfillmentStatus === "PENDING_PAYMENT"
              ? "CONFIRMED"
              : selectedOrder.fulfillmentStatus,
          courierName: draftCourier.trim(),
          awbNumber: draftAwb.trim().toUpperCase(),
        }),
      });
      const data = (await res.json()) as {
        order?: AdminOrderRow;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setDrawerError(data.error ?? "Failed to verify payment");
        return;
      }
      const updatedOrder: AdminOrderRow = {
        ...data.order,
        createdAt:
          typeof data.order.createdAt === "string"
            ? data.order.createdAt
            : new Date(data.order.createdAt).toISOString(),
      };
      setOrders((prev) =>
        prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
      );
      setSelectedOrder(updatedOrder);
      setDraftStatus(updatedOrder.fulfillmentStatus);
      setDraftPaymentStatus(updatedOrder.paymentStatus);
      setToast(
        `Verified payment & confirmed order ${updatedOrder.orderNumber}.`
      );
      router.refresh();
    } catch {
      setDrawerError("Network error while confirming payment.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    setSaving(true);
    setDrawerError(null);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fulfillmentStatus: draftStatus,
          paymentStatus: draftPaymentStatus,
          courierName: draftCourier.trim(),
          awbNumber: draftAwb.trim().toUpperCase(),
        }),
      });
      const data = (await res.json()) as {
        order?: AdminOrderRow;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setDrawerError(data.error ?? "Failed to update order");
        return;
      }

      const updatedOrder: AdminOrderRow = {
        ...data.order,
        createdAt:
          typeof data.order.createdAt === "string"
            ? data.order.createdAt
            : new Date(data.order.createdAt).toISOString(),
      };

      setOrders((prev) =>
        prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
      );
      setSelectedOrder(updatedOrder);
      setDraftStatus(updatedOrder.fulfillmentStatus);
      setDraftPaymentStatus(updatedOrder.paymentStatus);
      setToast(
        `Updated ${updatedOrder.orderNumber} → ${updatedOrder.fulfillmentStatus}${
          updatedOrder.awbNumber ? ` (AWB: ${updatedOrder.awbNumber})` : ""
        }.`
      );
      router.refresh();
    } catch {
      setDrawerError("Network error while updating fulfillment status.");
    } finally {
      setSaving(false);
    }
  };

  const parsedAddress = selectedOrder
    ? safeJsonParse<ShippingAddressSnapshot | null>(
        selectedOrder.shippingAddressJson,
        null
      )
    : null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-[#111827] sm:text-2xl">
          Orders &amp; Fulfillment Manager
        </h1>
        <p className="text-xs text-[#6B7280]">
          Verify Razorpay payments, update workflow stages (PENDING_PAYMENT → CONFIRMED → PACKED → SHIPPED → DELIVERED), assign courier AWB numbers, and print GST tax invoices
        </p>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-md border border-[#10B981]/40 bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#065F46]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Filter Bar */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-3 p-4 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search #LSC1001, customer, phone, AWB, or GSTIN..."
              className="pl-9 text-xs"
            />
          </div>

          <div className="md:col-span-3">
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="text-xs">
                <SelectValue placeholder="Payment Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Payments</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="FAILED">Failed</SelectItem>
                <SelectItem value="PARTIALLY_REFUNDED">Partially Refunded</SelectItem>
                <SelectItem value="REFUNDED">Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-3">
            <Select
              value={fulfillmentFilter}
              onValueChange={setFulfillmentFilter}
            >
              <SelectTrigger className="text-xs">
                <SelectValue placeholder="Fulfillment Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Fulfillment Stages</SelectItem>
                <SelectItem value="PENDING_PAYMENT">Pending Payment</SelectItem>
                <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                <SelectItem value="PACKED">Packed</SelectItem>
                <SelectItem value="SHIPPED">Shipped</SelectItem>
                <SelectItem value="DELIVERED">Delivered</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer / GSTIN</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Fulfillment</th>
                  <th className="px-4 py-3">Courier &amp; AWB</th>
                  <th className="px-4 py-3 text-right">Grand Total</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openOrderDrawer(order)}
                        className="font-mono font-bold text-[#111827] hover:underline cursor-pointer"
                      >
                        {order.orderNumber}
                      </button>
                      <div className="text-[11px] text-[#6B7280]">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        · {order.items.length} line(s)
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#111827]">
                        {order.customerName}
                      </div>
                      <div className="text-[11px] text-[#6B7280]">
                        +91-{order.customerPhone}
                      </div>
                      {order.gstin && (
                        <div className="font-mono text-[11px] text-[#111827]">
                          GSTIN: {order.gstin}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-1">
                        <Badge variant={getPaymentBadge(order.paymentStatus)}>
                          {order.paymentStatus}
                        </Badge>
                        <span className="text-[11px] text-[#6B7280]">
                          {formatPaymentMethodLabel(order.paymentMethod)}
                        </span>
                        {order.payments?.[0]?.gatewayPaymentId && (
                          <span className="font-mono text-[10px] text-[#0F2942]">
                            Ref: {order.payments[0].gatewayPaymentId}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <Badge
                        variant={getFulfillmentBadge(order.fulfillmentStatus)}
                      >
                        {order.fulfillmentStatus}
                      </Badge>
                    </td>

                    <td className="px-4 py-3">
                      {order.awbNumber ? (
                        <div>
                          <div className="font-medium text-[#111827]">
                            {order.courierName || "Courier Assigned"}
                          </div>
                          <div className="font-mono text-[11px] font-bold text-[#111827]">
                            {order.awbNumber}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#9CA3AF]">
                          Awaiting dispatch AWB
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 text-right font-mono font-bold text-[#111827]">
                      {formatINR(order.totalAmount)}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => openOrderDrawer(order)}
                        >
                          <Truck className="h-3.5 w-3.5" />
                          Update
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link
                            href={`/orders/${encodeURIComponent(order.orderNumber)}/invoice`}
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Invoice
                          </Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-xs text-[#6B7280]"
                    >
                      No orders matched the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Order Detail & Dispatch Drawer */}
      <Sheet
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
      >
        <SheetContent side="right" className="max-w-xl overflow-y-auto p-0">
          {selectedOrder && (
            <>
              <SheetHeader className="bg-[#F9FAFB] px-5 py-4 pr-12">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <SheetTitle className="font-mono text-lg font-extrabold text-[#111827]">
                    Order {selectedOrder.orderNumber}
                  </SheetTitle>
                  <Badge
                    variant={getFulfillmentBadge(
                      selectedOrder.fulfillmentStatus
                    )}
                  >
                    {selectedOrder.fulfillmentStatus}
                  </Badge>
                </div>
                <p className="text-xs text-[#6B7280]">
                  Placed on{" "}
                  {new Date(selectedOrder.createdAt).toLocaleString("en-IN")}
                </p>
              </SheetHeader>

              <div className="space-y-5 p-5">
                {drawerError && (
                  <div className="flex items-center gap-2 rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] px-3 py-2 text-xs text-[#991B1B]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{drawerError}</span>
                  </div>
                )}

                {selectedOrder.paymentMethod !== "COD" &&
                  selectedOrder.paymentStatus === "PENDING" &&
                  selectedOrder.fulfillmentStatus !== "CANCELLED" && (
                    <div className="space-y-2.5 rounded-md border border-[#F59E0B]/50 bg-[#FEF3C7] p-4 text-xs">
                      <p className="font-bold text-[#92400E]">
                        Online Payment Verification Required
                      </p>
                      <p className="text-[#78350F]">
                        {selectedOrder.payments?.[0]?.gatewayPaymentId ? (
                          <>
                            Customer submitted payment reference:{" "}
                            <strong className="font-mono">
                              {selectedOrder.payments[0].gatewayPaymentId}
                            </strong>
                          </>
                        ) : (
                          "No payment reference recorded yet."
                        )}
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        disabled={saving}
                        onClick={() => void handleVerifyPaymentAndConfirm()}
                        className="bg-[#065F46] text-white hover:bg-[#047857]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {saving
                          ? "Confirming..."
                          : "Verify Payment Received & Confirm Order"}
                      </Button>
                    </div>
                  )}

                {/* Fulfillment Update Form */}
                <form
                  onSubmit={(e) => void handleSaveOrder(e)}
                  className="space-y-4 rounded-md border border-[#111827]/20 bg-[#F9FAFB] p-4"
                >
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111827]">
                    <PackageCheck className="h-4 w-4" />
                    Update Dispatch &amp; AWB Tracking
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="fulfillmentSelect">
                        Fulfillment Stage
                      </Label>
                      <Select
                        value={draftStatus}
                        onValueChange={(val) =>
                          setDraftStatus(
                            val as AdminOrderRow["fulfillmentStatus"]
                          )
                        }
                      >
                        <SelectTrigger id="fulfillmentSelect">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PENDING_PAYMENT">
                            PENDING_PAYMENT
                          </SelectItem>
                          <SelectItem value="CONFIRMED">CONFIRMED</SelectItem>
                          <SelectItem value="PACKED">PACKED</SelectItem>
                          <SelectItem value="SHIPPED">SHIPPED</SelectItem>
                          <SelectItem value="DELIVERED">DELIVERED</SelectItem>
                          <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="paymentSelect">Payment Status</Label>
                      <Select
                        value={draftPaymentStatus}
                        onValueChange={(val) =>
                          setDraftPaymentStatus(
                            val as AdminOrderRow["paymentStatus"]
                          )
                        }
                      >
                        <SelectTrigger id="paymentSelect">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PAID">PAID</SelectItem>
                          <SelectItem value="PENDING">PENDING</SelectItem>
                          <SelectItem value="FAILED">FAILED</SelectItem>
                          <SelectItem value="PARTIALLY_REFUNDED">PARTIALLY_REFUNDED</SelectItem>
                          <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="courierName">Courier Partner</Label>
                    <Input
                      id="courierName"
                      value={draftCourier}
                      onChange={(e) => setDraftCourier(e.target.value)}
                      placeholder="BlueDart / Delhivery / DTDC"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {COURIER_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setDraftCourier(preset)}
                          className="rounded border border-[#E5E7EB] bg-white px-2 py-0.5 text-[11px] font-medium text-[#374151] hover:border-[#111827] cursor-pointer"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="awbNumber">AWB Tracking Number</Label>
                    <Input
                      id="awbNumber"
                      value={draftAwb}
                      onChange={(e) =>
                        setDraftAwb(e.target.value.toUpperCase())
                      }
                      placeholder="BD992817263IN"
                      className="font-mono"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button type="submit" size="sm" disabled={saving}>
                      {saving ? "Saving..." : "Save Fulfillment Update"}
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <Link
                        href={`/orders/${encodeURIComponent(selectedOrder.orderNumber)}/invoice`}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Printable GST Invoice
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <Link
                        href={`/track-order?orderNumber=${encodeURIComponent(selectedOrder.orderNumber)}`}
                      >
                        Track Page <ExternalLink className="h-3 w-3" />
                      </Link>
                    </Button>
                  </div>
                </form>

                {(selectedOrder.paymentStatus === "PAID" ||
                  selectedOrder.paymentStatus === "PARTIALLY_REFUNDED") && (
                  <div className="space-y-3 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2]/60 p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold uppercase tracking-wide text-[#991B1B]">
                        Process Refund
                      </h4>
                      <span className="font-mono text-[11px] font-semibold text-[#7F1D1D]">
                        Refunded: {formatINR(selectedOrder.refundedAmount ?? 0)} /{" "}
                        {formatINR(selectedOrder.totalAmount)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor="rfAmt">Refund Amount (₹)</Label>
                        <Input
                          id="rfAmt"
                          type="number"
                          step="0.01"
                          min="1"
                          value={refundAmount}
                          onChange={(e) => setRefundAmount(e.target.value)}
                          className="bg-white font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="rfReason">Reason *</Label>
                        <Input
                          id="rfReason"
                          value={refundReason}
                          onChange={(e) => setRefundReason(e.target.value)}
                          placeholder="Customer return / defective item"
                          className="bg-white"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-[11px] font-medium text-[#7F1D1D]">
                      <input
                        type="checkbox"
                        checked={restockItems}
                        onChange={(e) => setRestockItems(e.target.checked)}
                      />
                      Restore line-item variant stock quantities if full refund
                    </label>

                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={refundBusy}
                      onClick={() => void handleProcessRefund()}
                    >
                      {refundBusy ? "Processing Refund..." : "Issue Refund Now"}
                    </Button>
                  </div>
                )}

                {/* Buyer & Shipping Summary */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-md border border-[#E5E7EB] bg-white p-3 text-xs">
                    <p className="text-[11px] font-bold uppercase text-[#6B7280]">
                      Buyer &amp; B2B Tax Info
                    </p>
                    <p className="mt-1 font-bold text-[#111827]">
                      {selectedOrder.customerName}
                    </p>
                    <p className="text-[#4B5563]">
                      {selectedOrder.customerEmail}
                    </p>
                    <p className="text-[#4B5563]">
                      +91-{selectedOrder.customerPhone}
                    </p>
                    {selectedOrder.companyName && (
                      <p className="mt-1 font-semibold text-[#111827]">
                        {selectedOrder.companyName}
                      </p>
                    )}
                    {selectedOrder.gstin && (
                      <p className="font-mono text-[11px] font-bold text-[#111827]">
                        GSTIN: {selectedOrder.gstin}
                      </p>
                    )}
                  </div>

                  <div className="rounded-md border border-[#E5E7EB] bg-white p-3 text-xs">
                    <p className="text-[11px] font-bold uppercase text-[#6B7280]">
                      Shipping Destination
                    </p>
                    {parsedAddress ? (
                      <div className="mt-1 space-y-0.5 text-[#374151]">
                        <p className="font-semibold text-[#111827]">
                          {parsedAddress.fullName}
                        </p>
                        <p>{parsedAddress.line1}</p>
                        {parsedAddress.line2 && <p>{parsedAddress.line2}</p>}
                        <p>
                          {parsedAddress.city}, {parsedAddress.state} -{" "}
                          {parsedAddress.pincode}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-1 text-[#6B7280]">Address unavailable</p>
                    )}
                  </div>
                </div>

                {/* Line Items & Tax Breakdown */}
                <div className="rounded-md border border-[#E5E7EB] bg-white">
                  <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs font-bold text-[#111827]">
                    Order Items ({selectedOrder.items.length})
                  </div>
                  <div className="divide-y divide-[#E5E7EB]">
                    {selectedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-2 p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#111827]">
                            {item.titleSnapshot}
                          </p>
                          <p className="text-[11px] text-[#6B7280]">
                            SKU:{" "}
                            <span className="font-mono font-semibold text-[#111827]">
                              {item.skuSnapshot}
                            </span>{" "}
                            · {item.variantSnapshot} · HSN {item.hsnSnapshot}
                          </p>
                        </div>
                        <div className="text-right font-mono shrink-0">
                          <div className="font-bold text-[#111827]">
                            {formatINR(item.lineTotal)}
                          </div>
                          <div className="text-[11px] text-[#6B7280]">
                            {item.quantity} × {formatINR(item.unitPrice)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1 border-t border-[#E5E7EB] bg-[#F9FAFB] p-3 text-xs">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-mono">
                        {formatINR(selectedOrder.subtotal)}
                      </span>
                    </div>
                    {selectedOrder.discountAmount > 0 && (
                      <div className="flex justify-between text-[#065F46]">
                        <span>
                          Discount{" "}
                          {selectedOrder.couponCode
                            ? `(${selectedOrder.couponCode})`
                            : ""}
                        </span>
                        <span className="font-mono">
                          - {formatINR(selectedOrder.discountAmount)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span className="font-mono">
                        {formatINR(selectedOrder.shippingFee)}
                      </span>
                    </div>
                    {selectedOrder.igstAmount > 0 ? (
                      <div className="flex justify-between">
                        <span>IGST (18% Inter-state)</span>
                        <span className="font-mono">
                          {formatINR(selectedOrder.igstAmount)}
                        </span>
                      </div>
                    ) : (
                      <div className="flex justify-between">
                        <span>CGST + SGST (9% + 9% Intra-state)</span>
                        <span className="font-mono">
                          {formatINR(
                            selectedOrder.cgstAmount + selectedOrder.sgstAmount
                          )}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-[#E5E7EB] pt-1.5 text-sm font-extrabold text-[#111827]">
                      <span>Grand Total</span>
                      <span className="font-mono">
                        {formatINR(selectedOrder.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
