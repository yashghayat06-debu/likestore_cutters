"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  TicketPercent,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatINR } from "@/lib/format";

export interface AdminCouponRow {
  id: string;
  code: string;
  discountType: "FLAT" | "PERCENT";
  value: number;
  minOrderValue: number;
  isFirstOrderOnly: boolean;
  isActive: boolean;
}

interface CouponsManagerClientProps {
  initialCoupons: AdminCouponRow[];
}

export function CouponsManagerClient({
  initialCoupons,
}: CouponsManagerClientProps) {
  const router = useRouter();
  const [coupons, setCoupons] = useState<AdminCouponRow[]>(initialCoupons);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"FLAT" | "PERCENT">("FLAT");
  const [value, setValue] = useState("100");
  const [minOrderValue, setMinOrderValue] = useState("500");
  const [isFirstOrderOnly, setIsFirstOrderOnly] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingId(null);
    setCode("");
    setDiscountType("FLAT");
    setValue("150");
    setMinOrderValue("1000");
    setIsFirstOrderOnly(false);
    setIsActive(true);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEditModal = (coupon: AdminCouponRow) => {
    setEditingId(coupon.id);
    setCode(coupon.code);
    setDiscountType(coupon.discountType);
    setValue(String(coupon.value));
    setMinOrderValue(String(coupon.minOrderValue));
    setIsFirstOrderOnly(coupon.isFirstOrderOnly);
    setIsActive(coupon.isActive);
    setFormError(null);
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    setToast(null);

    try {
      const endpoint = editingId
        ? `/api/admin/coupons/${editingId}`
        : "/api/admin/coupons";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          discountType,
          value: Number.parseFloat(value),
          minOrderValue: Number.parseFloat(minOrderValue),
          isFirstOrderOnly,
          isActive,
        }),
      });

      const data = (await res.json()) as {
        coupon?: AdminCouponRow;
        error?: string;
      };

      if (!res.ok || !data.coupon) {
        setFormError(data.error ?? "Failed to save coupon");
        return;
      }

      if (editingId) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === data.coupon!.id ? data.coupon! : c))
        );
        setToast(`Updated promo code ${data.coupon.code}.`);
      } else {
        setCoupons((prev) => [data.coupon!, ...prev]);
        setToast(`Created promo code ${data.coupon.code}.`);
      }

      setDialogOpen(false);
      router.refresh();
    } catch {
      setFormError("Network error while saving coupon.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (coupon: AdminCouponRow) => {
    setBusyId(coupon.id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });
      const data = (await res.json()) as { coupon?: AdminCouponRow };
      if (res.ok && data.coupon) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === coupon.id ? data.coupon! : c))
        );
        setToast(
          `${data.coupon.code} is now ${
            data.coupon.isActive ? "Active" : "Paused"
          }.`
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (coupon: AdminCouponRow) => {
    setBusyId(coupon.id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
        setToast(`Deleted promo code ${coupon.code}.`);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#111827] sm:text-2xl">
            Coupons &amp; Promo Codes
          </h1>
          <p className="text-xs text-[#6B7280]">
            Manage active storefront discount codes, minimum cart thresholds, and first-order rules
          </p>
        </div>

        <Button type="button" size="sm" onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Create Promo Code
        </Button>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-md border border-[#10B981]/40 bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#065F46]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Min Subtotal</th>
                  <th className="px-4 py-3">Eligibility</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {coupons.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1.5 rounded border border-[#0F2942]/20 bg-[#F9FAFB] px-2.5 py-1 font-mono font-bold text-[#0F2942]">
                        <TicketPercent className="h-3.5 w-3.5 text-[#F59E0B]" />
                        {coupon.code}
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono font-bold text-[#111827]">
                      {coupon.discountType === "FLAT"
                        ? `${formatINR(coupon.value)} OFF`
                        : `${coupon.value}% OFF`}
                    </td>

                    <td className="px-4 py-3 font-mono text-[#374151]">
                      {formatINR(coupon.minOrderValue)}
                    </td>

                    <td className="px-4 py-3">
                      <Badge variant="outline">
                        {coupon.isFirstOrderOnly
                          ? "First Order Only"
                          : "All Customers"}
                      </Badge>
                    </td>

                    <td className="px-4 py-3">
                      <Badge variant={coupon.isActive ? "inStock" : "soldOut"}>
                        {coupon.isActive ? "Active" : "Paused"}
                      </Badge>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={busyId === coupon.id}
                          onClick={() => void handleToggleActive(coupon)}
                        >
                          {coupon.isActive ? "Pause" : "Activate"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openEditModal(coupon)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={busyId === coupon.id}
                          onClick={() => void handleDelete(coupon)}
                          className="text-[#DC2626]"
                          aria-label={`Delete ${coupon.code}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}

                {coupons.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-xs text-[#6B7280]"
                    >
                      No promo codes configured yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create / Edit Coupon Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? `Edit Coupon ${code}` : "Create Promo Code"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={(e) => void handleSave(e)} className="space-y-4 p-5">
            {formError && (
              <div className="flex items-center gap-2 rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] px-3 py-2 text-xs text-[#991B1B]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="couponCode">Promo Code *</Label>
              <Input
                id="couponCode"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="FIRST100"
                className="font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Discount Type</Label>
                <Select
                  value={discountType}
                  onValueChange={(v) =>
                    setDiscountType(v as "FLAT" | "PERCENT")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FLAT">Flat (₹)</SelectItem>
                    <SelectItem value="PERCENT">Percentage (%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="couponValue">
                  {discountType === "FLAT" ? "Amount (₹) *" : "Percent (%) *"}
                </Label>
                <Input
                  id="couponValue"
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="minOrder">Minimum Cart Subtotal (₹)</Label>
              <Input
                id="minOrder"
                type="number"
                min={0}
                step="0.01"
                required
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFirstOrderOnly}
                  onChange={(e) => setIsFirstOrderOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#0F2942]"
                />
                First order only eligibility
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#0F2942]"
                />
                Coupon active immediately
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E5E7EB] pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Coupon"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
