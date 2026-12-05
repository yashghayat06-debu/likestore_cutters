"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  Building2,
  Tag,
  ShoppingBag,
  Lock,
  CheckCircle2,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatINR } from "@/lib/format";
import { calculateOrderGstSummary, INDIAN_STATES_AND_UTS } from "@/lib/gst";
import { GSTIN_REGEX, pincodeSchema } from "@/lib/validators";
import { useCartStore } from "@/store/cart-store";
import type { AccountAddressItem } from "@/components/store/account-dashboard-client";

interface CheckoutClientProps {
  initialUser: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    companyName: string | null;
    gstin: string | null;
  } | null;
  savedAddresses: AccountAddressItem[];
}

const emptySubscribe = () => () => {};

export function CheckoutClient({
  initialUser,
  savedAddresses,
}: CheckoutClientProps) {
  const router = useRouter();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const items = useCartStore((state) => state.items);
  const couponCode = useCartStore((state) => state.couponCode);
  const discountAmount = useCartStore((state) => state.discountAmount);
  const applyCoupon = useCartStore((state) => state.applyCoupon);
  const clearCart = useCartStore((state) => state.clearCart);

  const defaultAddr =
    savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0] ?? null;

  const [customerName, setCustomerName] = useState(
    initialUser?.name ?? defaultAddr?.fullName ?? ""
  );
  const [customerEmail, setCustomerEmail] = useState(
    initialUser && !initialUser.email.endsWith("@otp.jaibros.local")
      ? initialUser.email
      : ""
  );
  const [customerPhone, setCustomerPhone] = useState(
    initialUser?.phone ?? defaultAddr?.phone ?? ""
  );

  const [selectedAddrId, setSelectedAddrId] = useState<string>(
    defaultAddr?.id ?? "new"
  );
  const [line1, setLine1] = useState(defaultAddr?.line1 ?? "");
  const [line2, setLine2] = useState(defaultAddr?.line2 ?? "");
  const [city, setCity] = useState(defaultAddr?.city ?? "");
  const [stateName, setStateName] = useState(defaultAddr?.state ?? "Delhi");
  const [pincode, setPincode] = useState(defaultAddr?.pincode ?? "");

  const [claimGstCredit, setClaimGstCredit] = useState(
    Boolean(initialUser?.gstin)
  );
  const [companyName, setCompanyName] = useState(
    initialUser?.companyName ?? ""
  );
  const [gstin, setGstin] = useState(initialUser?.gstin ?? "");

  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">(
    "RAZORPAY"
  );

  const [promoInput, setPromoInput] = useState(couponCode ?? "");
  const [promoStatus, setPromoStatus] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Demo Razorpay Simulator Modal State
  const [rzpModalOpen, setRzpModalOpen] = useState(false);
  const [rzpOrderId, setRzpOrderId] = useState<string | null>(null);
  const [rzpSimulating, setRzpSimulating] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const effectiveDiscount = couponCode ? Math.min(discountAmount, subtotal) : 0;

  const summary = calculateOrderGstSummary({
    items: items.map((i) => ({
      unitPrice: i.price,
      quantity: i.quantity,
      gstRate: i.gstRate,
    })),
    discountAmount: effectiveDiscount,
    shippingState: stateName,
  });

  const handleSelectSavedAddress = (addrId: string) => {
    setSelectedAddrId(addrId);
    const found = savedAddresses.find((a) => a.id === addrId);
    if (found) {
      setCustomerName((prev) => prev || found.fullName);
      setCustomerPhone((prev) => prev || found.phone);
      setLine1(found.line1);
      setLine2(found.line2 ?? "");
      setCity(found.city);
      setStateName(found.state);
      setPincode(found.pincode);
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoLoading(true);
    setPromoStatus(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          subtotal,
          customerEmail: customerEmail || undefined,
          customerPhone: customerPhone || undefined,
        }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        code?: string;
        discountAmount?: number;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.valid) {
        applyCoupon(null, 0);
        setPromoStatus(data.error ?? "Coupon invalid");
      } else {
        applyCoupon(data.code ?? code, data.discountAmount ?? 0);
        setPromoStatus(data.message ?? `Applied ${data.code ?? code}`);
      }
    } catch {
      setPromoStatus("Unable to verify coupon right now.");
    } finally {
      setPromoLoading(false);
    }
  };

  const validateBeforePayment = (): boolean => {
    if (items.length === 0) {
      setError("Your cart is empty.");
      return false;
    }
    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim()) {
      setError("Please fill in recipient name, email, and 10-digit mobile number.");
      return false;
    }
    if (!line1.trim() || !city.trim() || !pincodeSchema.safeParse(pincode).success) {
      setError("Please enter a complete shipping address and valid 6-digit Indian PIN code.");
      return false;
    }
    if (claimGstCredit) {
      if (!companyName.trim()) {
        setError("Enter your Company Legal Name to claim GST Input Credit.");
        return false;
      }
      if (!GSTIN_REGEX.test(gstin.trim().toUpperCase())) {
        setError("Enter a valid 15-character Indian GSTIN (e.g. 07AABCP5678M1Z2).");
        return false;
      }
    }
    return true;
  };

  const submitFinalOrder = async (razorpayPayment?: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim(),
          companyName: claimGstCredit ? companyName.trim() : undefined,
          gstin: claimGstCredit ? gstin.trim().toUpperCase() : undefined,
          claimGstCredit,
          shippingAddress: {
            fullName: customerName.trim(),
            phone: customerPhone.trim(),
            line1: line1.trim(),
            line2: line2.trim() || undefined,
            city: city.trim(),
            state: stateName,
            pincode: pincode.trim(),
          },
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
          paymentMethod,
          couponCode: couponCode ?? undefined,
          razorpayPayment,
        }),
      });

      const data = (await res.json()) as {
        order?: { orderNumber: string };
        error?: string;
      };

      if (!res.ok || !data.order) {
        setError(data.error ?? "Order placement failed.");
        return;
      }

      clearCart();
      router.push(
        `/orders/${encodeURIComponent(data.order.orderNumber)}/confirmation`
      );
    } catch {
      setError("Network error while placing order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validateBeforePayment()) return;

    if (paymentMethod === "COD") {
      await submitFinalOrder();
      return;
    }

    // Initialize Razorpay order
    setSubmitting(true);
    try {
      const rzpRes = await fetch("/api/payments/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: summary.grandTotal,
        }),
      });
      const rzpData = (await rzpRes.json()) as {
        mode?: string;
        razorpayOrderId?: string;
        error?: string;
      };
      if (!rzpRes.ok || !rzpData.razorpayOrderId) {
        setError(rzpData.error ?? "Unable to initialize Razorpay checkout.");
        return;
      }

      setRzpOrderId(rzpData.razorpayOrderId);
      setRzpModalOpen(true);
    } catch {
      setError("Failed to start online payment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateRazorpaySuccess = async () => {
    if (!rzpOrderId) return;
    setRzpSimulating(true);
    setError(null);
    try {
      const demoRes = await fetch("/api/payments/razorpay/demo-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ razorpay_order_id: rzpOrderId }),
      });
      const demoData = (await demoRes.json()) as {
        razorpay_order_id?: string;
        razorpay_payment_id?: string;
        razorpay_signature?: string;
        error?: string;
      };
      if (
        !demoRes.ok ||
        !demoData.razorpay_order_id ||
        !demoData.razorpay_payment_id ||
        !demoData.razorpay_signature
      ) {
        setError(demoData.error ?? "Demo payment generation failed.");
        return;
      }

      const verifyRes = await fetch("/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(demoData),
      });
      const verifyData = (await verifyRes.json()) as { verified?: boolean };
      if (!verifyRes.ok || !verifyData.verified) {
        setError("Razorpay HMAC signature verification failed.");
        return;
      }

      setRzpModalOpen(false);
      await submitFinalOrder({
        razorpay_order_id: demoData.razorpay_order_id,
        razorpay_payment_id: demoData.razorpay_payment_id,
        razorpay_signature: demoData.razorpay_signature,
      });
    } catch {
      setError("Payment simulation encountered a network error.");
    } finally {
      setRzpSimulating(false);
    }
  };

  if (!mounted) {
    return (
      <div className="bg-[#F9FAFB] py-12 text-center text-xs text-[#6B7280]">
        Loading GST checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-[#F9FAFB] py-12">
        <div className="mx-auto max-w-md px-4">
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <ShoppingBag className="h-10 w-10 text-[#9CA3AF]" />
              <h1 className="text-base font-bold text-[#111827]">
                Your tooling cart is empty
              </h1>
              <p className="text-xs text-[#6B7280]">
                Add carbide inserts, ER collets, or metrology tools before checking out.
              </p>
              <Button asChild>
                <Link href="/collections/all">Explore Industrial Catalog</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F9FAFB] py-5 sm:py-8">
      <div className="mx-auto max-w-6xl px-3 sm:px-4">
        <div className="mb-5 sm:mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111827]">
              Industrial Checkout &amp; GST Billing
            </h1>
            <p className="text-xs text-[#6B7280]">
              Warehouse dispatch from {summary.storeState} ·{" "}
              {summary.isIntraState
                ? "Intra-State CGST (9%) + SGST (9%)"
                : `Inter-State IGST (18%) to ${stateName}`}
            </p>
          </div>
          {!initialUser && (
            <Link
              href="/login?redirect=/checkout"
              className="text-xs font-semibold text-[#0F2942] hover:underline"
            >
              Have an account? Login with Mobile OTP →
            </Link>
          )}
        </div>

        {error && (
          <div className="mb-5 rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] px-4 py-3 text-xs font-medium text-[#991B1B]">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => void handleCheckoutSubmit(e)}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Left Column: Customer, Address, GSTIN, Payment */}
          <div className="space-y-5 lg:col-span-7">
            {/* Contact Information */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  1. Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                <div className="space-y-1">
                  <Label htmlFor="chkName">Full Name *</Label>
                  <Input
                    id="chkName"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Rajesh Sharma"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="chkEmail">Email Address *</Label>
                  <Input
                    id="chkEmail"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="buyer@company.in"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="chkPhone">10-Digit Mobile *</Label>
                  <Input
                    id="chkPhone"
                    type="tel"
                    required
                    maxLength={10}
                    value={customerPhone}
                    onChange={(e) =>
                      setCustomerPhone(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="9811000002"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  2. Shipping Address (Pan-India)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {savedAddresses.length > 0 && (
                  <div className="space-y-1.5">
                    <Label>Use Saved Address</Label>
                    <div className="flex flex-wrap gap-2">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => handleSelectSavedAddress(addr.id)}
                          className={`rounded-md border px-3 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                            selectedAddrId === addr.id
                              ? "border-[#0F2942] bg-[#EFF6FF] font-semibold text-[#0F2942]"
                              : "border-[#E5E7EB] bg-white text-[#374151]"
                          }`}
                        >
                          {addr.city}, {addr.state} - {addr.pincode}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAddrId("new");
                          setLine1("");
                          setLine2("");
                          setCity("");
                          setPincode("");
                        }}
                        className={`rounded-md border px-3 py-1.5 text-xs cursor-pointer ${
                          selectedAddrId === "new"
                            ? "border-[#0F2942] bg-[#EFF6FF] font-semibold text-[#0F2942]"
                            : "border-[#E5E7EB] bg-white text-[#374151]"
                        }`}
                      >
                        + Enter New Address
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <Label htmlFor="chkLine1">
                    Factory / Plot / Street Address *
                  </Label>
                  <Input
                    id="chkLine1"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="Plot 44, Okhla Industrial Estate Phase III"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="chkLine2">Area / Landmark (Optional)</Label>
                  <Input
                    id="chkLine2"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    placeholder="Near Metro Station / Industrial Phase"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1">
                    <Label htmlFor="chkCity">City *</Label>
                    <Input
                      id="chkCity"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="New Delhi"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label>State / Union Territory *</Label>
                    <Select value={stateName} onValueChange={setStateName}>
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
                    <Label htmlFor="chkPin">6-Digit PIN Code *</Label>
                    <Input
                      id="chkPin"
                      required
                      maxLength={6}
                      value={pincode}
                      onChange={(e) =>
                        setPincode(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="110020"
                      className="font-mono"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* B2B GST Input Credit */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Building2 className="h-4 w-4 text-[#0F2942]" />
                  3. GST Tax Invoice Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <label className="flex items-center gap-2.5 font-semibold text-[#111827] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={claimGstCredit}
                    onChange={(e) => setClaimGstCredit(e.target.checked)}
                    className="h-4 w-4 accent-[#0F2942]"
                  />
                  Claim GST Input Credit (Save up to 18%)
                </label>

                {claimGstCredit && (
                  <div className="grid grid-cols-1 gap-3 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor="chkCompany">Company Legal Name *</Label>
                      <Input
                        id="chkCompany"
                        required={claimGstCredit}
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Precision CNC Components Pvt. Ltd."
                        className="bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="chkGstin">15-Character GSTIN *</Label>
                      <Input
                        id="chkGstin"
                        required={claimGstCredit}
                        maxLength={15}
                        value={gstin}
                        onChange={(e) =>
                          setGstin(e.target.value.toUpperCase())
                        }
                        placeholder="07AABCP5678M1Z2"
                        className="bg-white font-mono"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">4. Payment Method</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                <label
                  className={`flex items-start gap-3 rounded-md border p-3.5 cursor-pointer transition-colors ${
                    paymentMethod === "RAZORPAY"
                      ? "border-[#0F2942] bg-[#EFF6FF]/60"
                      : "border-[#E5E7EB] bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "RAZORPAY"}
                    onChange={() => setPaymentMethod("RAZORPAY")}
                    className="mt-0.5 accent-[#0F2942]"
                  />
                  <div className="flex-1">
                    <p className="flex items-center gap-1.5 font-bold text-[#111827]">
                      <CreditCard className="h-4 w-4 text-[#0F2942]" />
                      Razorpay Online Payment (UPI / Cards / NetBanking)
                    </p>
                    <p className="mt-0.5 text-[#6B7280]">
                      Instant payment confirmation with HMAC-SHA256 verification.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 rounded-md border p-3.5 cursor-pointer transition-colors ${
                    paymentMethod === "COD"
                      ? "border-[#0F2942] bg-[#EFF6FF]/60"
                      : "border-[#E5E7EB] bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-0.5 accent-[#0F2942]"
                  />
                  <div className="flex-1">
                    <p className="flex items-center gap-1.5 font-bold text-[#111827]">
                      <Banknote className="h-4 w-4 text-[#0F2942]" />
                      Cash on Delivery (COD)
                    </p>
                    <p className="mt-0.5 text-[#6B7280]">
                      Pay cash or UPI on courier delivery (status: PENDING).
                    </p>
                  </div>
                </label>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Live Order Summary + GST Split */}
          <div className="lg:col-span-5">
            <Card className="lg:sticky lg:top-28">
              <CardHeader className="border-b border-[#E5E7EB] pb-3">
                <CardTitle className="text-base">
                  Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <ul className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <li
                      key={item.variantId}
                      className="flex items-center gap-2.5 text-xs"
                    >
                      <div className="h-11 w-11 shrink-0 rounded border border-[#E5E7EB] bg-white p-1">
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          width={44}
                          height={44}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-[#111827]">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#6B7280]">
                          {item.optionValue} · Qty: {item.quantity} · SKU:{" "}
                          {item.sku}
                        </p>
                      </div>
                      <span className="font-bold text-[#111827]">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <Separator />

                {/* Promo Code Box */}
                <div className="space-y-1.5">
                  <div className="flex gap-1.5">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
                      <Input
                        value={promoInput}
                        onChange={(e) =>
                          setPromoInput(e.target.value.toUpperCase())
                        }
                        placeholder="Coupon code (FIRST100)"
                        className="h-8 pl-8 text-xs font-mono"
                      />
                    </div>
                    {couponCode ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          applyCoupon(null, 0);
                          setPromoInput("");
                          setPromoStatus(null);
                        }}
                        className="h-8 px-2.5 text-xs"
                      >
                        <X className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={promoLoading}
                        onClick={(e) => void handleApplyCoupon(e)}
                        className="h-8 px-3 text-xs"
                      >
                        Apply
                      </Button>
                    )}
                  </div>
                  {promoStatus && (
                    <p className="text-[11px] font-medium text-[#0F2942]">
                      {promoStatus}
                    </p>
                  )}
                </div>

                <Separator />

                {/* Detailed Totals & GST Breakdown */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#4B5563]">
                    <span>Subtotal (GST Inclusive)</span>
                    <span className="font-medium text-[#111827]">
                      {formatINR(summary.subtotal)}
                    </span>
                  </div>
                  {summary.discountAmount > 0 && (
                    <div className="flex justify-between text-[#065F46]">
                      <span>Coupon Discount ({couponCode})</span>
                      <span className="font-semibold">
                        -{formatINR(summary.discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#4B5563]">
                    <span className="flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-[#0F2942]" />
                      {summary.shippingLabel}
                    </span>
                    <span className="font-medium text-[#111827]">
                      {summary.shippingFee === 0
                        ? "FREE"
                        : formatINR(summary.shippingFee)}
                    </span>
                  </div>

                  <div className="my-2 rounded border border-[#E5E7EB] bg-[#F9FAFB] p-2.5 space-y-1 text-[11px]">
                    <div className="flex justify-between text-[#4B5563]">
                      <span>Taxable Base Value</span>
                      <span className="font-mono font-medium text-[#111827]">
                        {formatINR(summary.taxableValue)}
                      </span>
                    </div>
                    {summary.isIntraState ? (
                      <>
                        <div className="flex justify-between text-[#4B5563]">
                          <span>CGST (9% — Delhi Intra-State)</span>
                          <span className="font-mono text-[#111827]">
                            {formatINR(summary.cgstAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[#4B5563]">
                          <span>SGST (9% — Delhi Intra-State)</span>
                          <span className="font-mono text-[#111827]">
                            {formatINR(summary.sgstAmount)}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between text-[#4B5563]">
                        <span>IGST (18% — Inter-State to {stateName})</span>
                        <span className="font-mono text-[#111827]">
                          {formatINR(summary.igstAmount)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between text-base font-extrabold text-[#111827]">
                  <span>Grand Total</span>
                  <span>{formatINR(summary.grandTotal)}</span>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="w-full h-auto min-h-10 py-2.5 whitespace-normal text-center text-xs sm:text-sm"
                >
                  <Lock className="h-4 w-4" />
                  {submitting
                    ? "Processing Order..."
                    : paymentMethod === "RAZORPAY"
                      ? `Pay ${formatINR(summary.grandTotal)} & Place Order`
                      : `Place COD Order (${formatINR(summary.grandTotal)})`}
                </Button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6B7280]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0F2942]" />
                  Atomic inventory check &amp; instant GST tax invoice
                </p>
              </CardContent>
            </Card>
          </div>
        </form>
      </div>

      {/* Demo Razorpay Simulator Modal */}
      <Dialog open={rzpModalOpen} onOpenChange={setRzpModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader className="bg-[#0F2942] text-white rounded-t-lg">
            <DialogTitle className="text-white flex items-center justify-between pr-8 text-sm">
              <span>Razorpay Checkout Simulator (Test Mode)</span>
              <span className="font-mono text-xs text-[#F59E0B]">
                {formatINR(summary.grandTotal)}
              </span>
            </DialogTitle>
          </DialogHeader>

          <div className="p-5 space-y-4 text-xs">
            <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3 space-y-1">
              <p className="font-bold text-[#111827]">
                Jaibros | HMRPL Industrial Tooling
              </p>
              <p className="font-mono text-[11px] text-[#4B5563]">
                Gateway Order ID: {rzpOrderId}
              </p>
            </div>

            <Tabs defaultValue="upi">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="upi" className="text-xs">
                  UPI / QR
                </TabsTrigger>
                <TabsTrigger value="card" className="text-xs">
                  Card
                </TabsTrigger>
                <TabsTrigger value="nb" className="text-xs">
                  NetBanking
                </TabsTrigger>
              </TabsList>
              <TabsContent value="upi" className="pt-2 text-[#4B5563]">
                Simulate instant UPI payment via GPay / PhonePe / Paytm
                (verified via server HMAC-SHA256 signature).
              </TabsContent>
              <TabsContent value="card" className="pt-2 text-[#4B5563]">
                Simulate RuPay / Visa / Mastercard corporate debit or credit
                card authorization.
              </TabsContent>
              <TabsContent value="nb" className="pt-2 text-[#4B5563]">
                Simulate HDFC / ICICI / SBI corporate NetBanking payment.
              </TabsContent>
            </Tabs>

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={rzpSimulating}
                onClick={() => setRzpModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={rzpSimulating}
                onClick={() => void handleSimulateRazorpaySuccess()}
                className="flex-1 bg-[#10B981] hover:bg-[#059669] text-white"
              >
                <CheckCircle2 className="h-4 w-4" />
                {rzpSimulating
                  ? "Verifying HMAC Signature..."
                  : "Simulate Payment Success"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
