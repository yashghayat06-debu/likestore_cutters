"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  MapPin,
  Package,
  Building2,
  RotateCcw,
  FileText,
  Trash2,
  CheckCircle2,
  Heart,
  KeyRound,
  MailCheck,
  Plus,
  ShieldAlert,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductCard } from "@/components/store/product-card";
import { formatINR } from "@/lib/format";
import { INDIAN_STATES_AND_UTS } from "@/lib/gst";
import { formatPaymentMethodLabel } from "@/lib/payment-constants";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import type { ProductCardData } from "@/types/catalog";

export interface AccountAddressItem {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface AccountOrderItem {
  id: string;
  productId: string | null;
  variantId: string | null;
  titleSnapshot: string;
  variantSnapshot: string;
  skuSnapshot: string;
  hsnSnapshot: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  productSlug: string | null;
  imageUrl: string;
  vendorTag: string;
  gstRate: number;
  optionName: string;
  mrp: number;
  stockQty: number;
}

export interface AccountOrder {
  id: string;
  orderNumber: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  courierName: string | null;
  awbNumber: string | null;
  createdAt: string;
  items: AccountOrderItem[];
}

interface AccountDashboardProps {
  initialUser: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    companyName: string | null;
    gstin: string | null;
    emailVerified?: boolean;
    phoneVerified?: boolean;
  };
  initialAddresses: AccountAddressItem[];
  initialOrders: AccountOrder[];
  initialWishlist?: ProductCardData[];
}

export function AccountDashboardClient({
  initialUser,
  initialAddresses,
  initialOrders,
  initialWishlist = [],
}: AccountDashboardProps) {
  const router = useRouter();
  const replaceItemsForReorder = useCartStore(
    (state) => state.replaceItemsForReorder
  );
  const wishlistIds = useWishlistStore((state) => state.productIds);
  const wishlistSynced = useWishlistStore((state) => state.hasSynced);
  const visibleWishlist = wishlistSynced
    ? initialWishlist.filter((product) => wishlistIds.includes(product.id))
    : initialWishlist;

  // Profile / GSTIN editor
  const [name, setName] = useState(initialUser.name);
  const [companyName, setCompanyName] = useState(initialUser.companyName ?? "");
  const [gstin, setGstin] = useState(initialUser.gstin ?? "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  // Email verification resend & Password change
  const [verifyResending, setVerifyResending] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Addresses state
  const [addresses, setAddresses] = useState<AccountAddressItem[]>(initialAddresses);
  const [addrForm, setAddrForm] = useState({
    fullName: initialUser.name,
    phone: initialUser.phone ?? "",
    line1: "",
    line2: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    isDefault: false,
  });
  const [addrSaving, setAddrSaving] = useState(false);
  const [addrError, setAddrError] = useState<string | null>(null);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleResendVerification = async () => {
    setVerifyResending(true);
    setVerifyMsg(null);
    try {
      const res = await fetch("/api/auth/verify-email", { method: "PUT" });
      const data = (await res.json()) as { error?: string; message?: string };
      setVerifyMsg(
        res.ok
          ? data.message ?? "Verification email dispatched."
          : data.error ?? "Unable to send verification link."
      );
    } catch {
      setVerifyMsg("Network error sending verification email.");
    } finally {
      setVerifyResending(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword !== confirmNewPassword) {
      setPwMsg({ ok: false, text: "New passwords do not match." });
      return;
    }
    setPwSaving(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword: confirmNewPassword,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setPwMsg({ ok: false, text: data.error ?? "Unable to update password." });
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        setPwMsg({
          ok: true,
          text: data.message ?? "Password updated successfully.",
        });
      }
    } catch {
      setPwMsg({ ok: false, text: "Network error updating password." });
    } finally {
      setPwSaving(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, companyName, gstin }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setProfileMsg({ ok: false, text: data.error ?? "Failed to update profile" });
      } else {
        setProfileMsg({
          ok: true,
          text: "Profile & GSTIN settings saved cleanly.",
        });
        router.refresh();
      }
    } catch {
      setProfileMsg({ ok: false, text: "Network error saving profile" });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrSaving(true);
    setAddrError(null);
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addrForm),
      });
      const data = (await res.json()) as {
        address?: AccountAddressItem;
        error?: string;
      };
      if (!res.ok || !data.address) {
        setAddrError(data.error ?? "Failed to add address");
      } else {
        setAddresses((prev) =>
          data.address!.isDefault
            ? [
                data.address!,
                ...prev.map((a) => ({ ...a, isDefault: false })),
              ]
            : [...prev, data.address!]
        );
        setAddrForm({
          fullName: name,
          phone: initialUser.phone ?? "",
          line1: "",
          line2: "",
          city: "",
          state: "Maharashtra",
          pincode: "",
          isDefault: false,
        });
      }
    } catch {
      setAddrError("Network error adding address");
    } finally {
      setAddrSaving(false);
    }
  };

  const handleSetDefaultAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    if (res.ok) {
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === id }))
      );
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const handleReorder = (order: AccountOrder) => {
    const reorderItems = order.items
      .filter(
        (
          item
        ): item is AccountOrderItem & {
          productId: string;
          variantId: string;
          productSlug: string;
        } =>
          Boolean(
            item.productId &&
              item.variantId &&
              item.productSlug &&
              item.stockQty > 0
          )
      )
      .map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        slug: item.productSlug,
        title: item.titleSnapshot,
        vendorTag: item.vendorTag,
        sku: item.skuSnapshot,
        optionName: item.optionName,
        optionValue: item.variantSnapshot,
        hsnCode: item.hsnSnapshot,
        gstRate: item.gstRate,
        price: item.unitPrice,
        mrp: item.mrp,
        imageUrl: item.imageUrl,
        quantity: Math.min(item.quantity, Math.max(item.stockQty, 1)),
        stockQty: item.stockQty,
      }));
    if (reorderItems.length > 0) {
      replaceItemsForReorder(reorderItems);
    }
  };

  return (
    <div className="bg-[#F9FAFB] py-5 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6 px-3 sm:px-4">
        {/* Top Account Header */}
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-[#111827]">
                  Welcome, {name}
                </h1>
                <Badge variant="outline">{initialUser.role}</Badge>
                {initialUser.emailVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                    <MailCheck className="h-3 w-3" />
                    Email Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                    <ShieldAlert className="h-3 w-3" />
                    Email Unverified
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                {initialUser.email}
                {initialUser.phone ? ` · +91-${initialUser.phone}` : ""}
                {gstin ? ` · GSTIN: ${gstin}` : ""}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {initialUser.role === "ADMIN" && (
                <Button size="sm" asChild>
                  <Link href="/admin">Admin Operations Portal</Link>
                </Button>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link href="/checkout">Go to Checkout</Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleLogout()}
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>

          {!initialUser.emailVerified && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#F59E0B]/50 bg-[#FEF3C7]/60 px-3.5 py-2 text-xs text-[#92400E]">
              <span>
                Verify your email address to enable order email notifications
                and faster account recovery.
              </span>
              <div className="flex items-center gap-2">
                {verifyMsg && (
                  <span className="font-semibold text-[#065F46]">
                    {verifyMsg}
                  </span>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={verifyResending}
                  onClick={() => void handleResendVerification()}
                  className="h-7 bg-white text-xs"
                >
                  {verifyResending ? "Sending..." : "Resend Verification Link"}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Account Tabs */}
        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="flex h-auto w-full flex-nowrap overflow-x-auto no-scrollbar justify-start gap-1 bg-[#E5E7EB]/60 p-1 sm:flex-wrap">
            <TabsTrigger value="orders" className="shrink-0 text-xs gap-1.5">
              <Package className="h-3.5 w-3.5" />
              Order History ({initialOrders.length})
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="shrink-0 text-xs gap-1.5">
              <Heart className="h-3.5 w-3.5" />
              Wishlist ({visibleWishlist.length})
            </TabsTrigger>
            <TabsTrigger value="addresses" className="shrink-0 text-xs gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              Saved Addresses ({addresses.length})
            </TabsTrigger>
            <TabsTrigger value="gst" className="shrink-0 text-xs gap-1.5">
              <Building2 className="h-3.5 w-3.5" />
              Profile, GSTIN &amp; Security
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-4">
            {initialOrders.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-xs text-[#6B7280]">
                  You have not placed any orders yet.{" "}
                  <Link
                    href="/collections/all"
                    className="font-semibold text-[#D97706] underline"
                  >
                    Explore CNC Tooling Catalog
                  </Link>
                </CardContent>
              </Card>
            ) : (
              initialOrders.map((order) => (
                <Card key={order.id}>
                  <CardHeader className="border-b border-[#E5E7EB] bg-[#F9FAFB]/70 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                          className="font-mono text-sm font-extrabold text-[#D97706] hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                        <Badge
                          variant={
                            order.fulfillmentStatus === "SHIPPED" ||
                            order.fulfillmentStatus === "DELIVERED"
                              ? "inStock"
                              : order.fulfillmentStatus === "CANCELLED" ||
                                  order.paymentStatus === "FAILED"
                                ? "soldOut"
                                : "newArrival"
                          }
                        >
                          {order.fulfillmentStatus}
                        </Badge>
                        <Badge variant="outline">
                          {formatPaymentMethodLabel(order.paymentMethod)} ·{" "}
                          {order.paymentStatus}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={
                            !order.items.some(
                              (item) =>
                                Boolean(
                                  item.productId &&
                                    item.variantId &&
                                    item.productSlug &&
                                    item.stockQty > 0
                                )
                            )
                          }
                          onClick={() => handleReorder(order)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reorder
                        </Button>
                        {order.fulfillmentStatus === "PENDING_PAYMENT" ||
                        (order.paymentMethod !== "COD" &&
                          order.paymentStatus === "PENDING") ? (
                          <Button size="sm" asChild>
                            <Link
                              href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                            >
                              <FileText className="h-3.5 w-3.5" />
                              Payment Status
                            </Link>
                          </Button>
                        ) : (
                          <Button size="sm" asChild>
                            <Link
                              href={`/orders/${encodeURIComponent(order.orderNumber)}/invoice`}
                            >
                              <FileText className="h-3.5 w-3.5" />
                              Download GST Invoice
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-3">
                    <div className="divide-y divide-[#F3F4F6]">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 py-2 text-xs"
                        >
                          <div>
                            {item.productSlug ? (
                              <Link
                                href={`/products/${item.productSlug}`}
                                className="font-semibold text-[#111827] hover:text-[#D97706]"
                              >
                                {item.titleSnapshot}
                              </Link>
                            ) : (
                              <span className="font-semibold text-[#111827]">
                                {item.titleSnapshot}
                              </span>
                            )}
                            <p className="text-[#6B7280]">
                              {item.variantSnapshot} · SKU: {item.skuSnapshot} ·
                              Qty: {item.quantity}
                            </p>
                          </div>
                          <span className="font-bold text-[#111827]">
                            {formatINR(item.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3 text-xs text-[#4B5563]">
                      <div>
                        {order.awbNumber ? (
                          <span>
                            {order.courierName} · AWB:{" "}
                            <strong className="font-mono text-[#111827]">
                              {order.awbNumber}
                            </strong>
                          </span>
                        ) : (
                          <span>
                            GST:{" "}
                            {order.igstAmount > 0
                              ? `IGST ${formatINR(order.igstAmount)}`
                              : `CGST ${formatINR(order.cgstAmount)} + SGST ${formatINR(order.sgstAmount)}`}
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-extrabold text-[#111827]">
                        Total: {formatINR(order.totalAmount)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Saved Addresses Tab */}
          <TabsContent value="addresses">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-6">
                {addresses.map((addr) => (
                  <Card key={addr.id}>
                    <CardContent className="p-4 flex items-start justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#111827]">
                            {addr.fullName}
                          </span>
                          {addr.isDefault && (
                            <Badge variant="inStock">Default</Badge>
                          )}
                        </div>
                        <p className="text-[#4B5563]">{addr.line1}</p>
                        {addr.line2 && (
                          <p className="text-[#4B5563]">{addr.line2}</p>
                        )}
                        <p className="text-[#4B5563]">
                          {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                        <p className="font-mono text-[#6B7280]">
                          Phone: +91-{addr.phone}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        {!addr.isDefault && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void handleSetDefaultAddress(addr.id)}
                          >
                            Set Default
                          </Button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDeleteAddress(addr.id)}
                          className="text-[#9CA3AF] hover:text-[#DC2626] p-1 cursor-pointer"
                          aria-label="Delete address"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="lg:col-span-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Plus className="h-4 w-4 text-[#D97706]" />
                    Add New Shipping Address
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={(e) => void handleAddAddress(e)}
                    className="space-y-3 text-xs"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor="addrName">Recipient Name *</Label>
                        <Input
                          id="addrName"
                          required
                          value={addrForm.fullName}
                          onChange={(e) =>
                            setAddrForm({ ...addrForm, fullName: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="addrPhone">Mobile Number *</Label>
                        <Input
                          id="addrPhone"
                          required
                          maxLength={10}
                          value={addrForm.phone}
                          onChange={(e) =>
                            setAddrForm({
                              ...addrForm,
                              phone: e.target.value.replace(/\D/g, ""),
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="addrLine1">Address Line 1 *</Label>
                      <Input
                        id="addrLine1"
                        required
                        value={addrForm.line1}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, line1: e.target.value })
                        }
                        placeholder="Plot / Street / Industrial Area"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="addrLine2">Address Line 2</Label>
                      <Input
                        id="addrLine2"
                        value={addrForm.line2}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, line2: e.target.value })
                        }
                        placeholder="Landmark / Sector"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="space-y-1">
                        <Label htmlFor="addrCity">City *</Label>
                        <Input
                          id="addrCity"
                          required
                          value={addrForm.city}
                          onChange={(e) =>
                            setAddrForm({ ...addrForm, city: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>State / UT *</Label>
                        <Select
                          value={addrForm.state}
                          onValueChange={(val) =>
                            setAddrForm({ ...addrForm, state: val })
                          }
                        >
                          <SelectTrigger className="bg-white text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {INDIAN_STATES_AND_UTS.map((st) => (
                              <SelectItem key={st} value={st} className="text-xs">
                                {st}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="addrPin">PIN Code *</Label>
                        <Input
                          id="addrPin"
                          required
                          maxLength={6}
                          value={addrForm.pincode}
                          onChange={(e) =>
                            setAddrForm({
                              ...addrForm,
                              pincode: e.target.value.replace(/\D/g, ""),
                            })
                          }
                        />
                      </div>
                    </div>

                    {addrError && (
                      <p className="text-xs font-medium text-[#991B1B]">
                        {addrError}
                      </p>
                    )}

                    <Button type="submit" disabled={addrSaving} className="w-full">
                      {addrSaving ? "Saving..." : "Save Shipping Address"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* GSTIN / Company Profile & Security Tab */}
          <TabsContent value="gst">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Company Legal Name &amp; 15-Digit GSTIN
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={(e) => void handleSaveProfile(e)}
                    className="space-y-4 text-xs"
                  >
                    <div className="space-y-1">
                      <Label htmlFor="profName">Full Name *</Label>
                      <Input
                        id="profName"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="profCompany">Company Legal Name</Label>
                      <Input
                        id="profCompany"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Precision CNC Components Pvt. Ltd."
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="profGstin">15-Character Indian GSTIN</Label>
                      <Input
                        id="profGstin"
                        maxLength={15}
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value.toUpperCase())}
                        placeholder="07AABCP5678M1Z2"
                        className="font-mono"
                      />
                    </div>

                    {profileMsg && (
                      <p
                        className={`flex items-center gap-1.5 font-medium ${
                          profileMsg.ok ? "text-[#065F46]" : "text-[#991B1B]"
                        }`}
                      >
                        {profileMsg.ok && <CheckCircle2 className="h-4 w-4" />}
                        {profileMsg.text}
                      </p>
                    )}

                    <Button type="submit" disabled={profileSaving}>
                      {profileSaving ? "Saving..." : "Update Company & GSTIN"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <KeyRound className="h-4 w-4 text-[#D97706]" />
                    Change Account Password
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={(e) => void handleChangePassword(e)}
                    className="space-y-4 text-xs"
                  >
                    <div className="space-y-1">
                      <Label htmlFor="curPw">Current Password *</Label>
                      <Input
                        id="curPw"
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="nextPw">New Password (min 8 chars) *</Label>
                      <Input
                        id="nextPw"
                        type="password"
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 8 characters"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="confPw">Confirm New Password *</Label>
                      <Input
                        id="confPw"
                        type="password"
                        required
                        minLength={8}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Re-enter new password"
                      />
                    </div>

                    {pwMsg && (
                      <p
                        className={`flex items-center gap-1.5 font-medium ${
                          pwMsg.ok ? "text-[#065F46]" : "text-[#991B1B]"
                        }`}
                      >
                        {pwMsg.ok && <CheckCircle2 className="h-4 w-4" />}
                        {pwMsg.text}
                      </p>
                    )}

                    <Button type="submit" variant="dark" disabled={pwSaving}>
                      {pwSaving ? "Updating..." : "Change Password"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Saved Wishlist Tab */}
          <TabsContent value="wishlist">
            {visibleWishlist.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-xs text-[#6B7280] space-y-3">
                  <p>You have not bookmarked any tools yet.</p>
                  <Button asChild size="sm">
                    <Link href="/collections/all">Browse CNC Tooling Catalog</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {visibleWishlist.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
