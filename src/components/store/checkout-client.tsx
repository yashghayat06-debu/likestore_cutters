"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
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
  X,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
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
import { OWNER_RAZORPAY_PAYMENT_LINK } from "@/lib/payment-constants";
import {
  calculateOrderGstSummary,
  DEFAULT_SHIPPING_CONFIG,
  INDIAN_STATES_AND_UTS,
  type ShippingConfig,
} from "@/lib/gst";
import {
  GSTIN_REGEX,
  pincodeSchema,
  razorpayPaymentRefSchema,
} from "@/lib/validators";
import { useCartStore } from "@/store/cart-store";
import type { AccountAddressItem } from "@/components/store/account-dashboard-client";

interface RazorpaySuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailurePayload {
  error?: {
    description?: string;
    reason?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (resp: RazorpayFailurePayload) => void
  ) => void;
}

interface RazorpayConstructorOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
  handler: (response: RazorpaySuccessPayload) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayConstructorOptions) => RazorpayCheckoutInstance;
  }
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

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
  razorpayStatus?: {
    isConfigured: boolean;
    mode: "live" | "test" | "unconfigured";
  };
  paymentLink?: string;
  shippingConfig?: ShippingConfig;
  warehouseState?: string;
}

const emptySubscribe = () => () => {};

export function CheckoutClient({
  initialUser,
  savedAddresses,
  razorpayStatus = { isConfigured: false, mode: "unconfigured" },
  paymentLink = OWNER_RAZORPAY_PAYMENT_LINK,
  shippingConfig = DEFAULT_SHIPPING_CONFIG,
  warehouseState = "Maharashtra",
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
    initialUser && !initialUser.email.endsWith("@otp.likestorecutters.local")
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
  const [stateName, setStateName] = useState(
    defaultAddr?.state ?? warehouseState
  );
  const [pincode, setPincode] = useState(defaultAddr?.pincode ?? "");

  const [claimGstCredit, setClaimGstCredit] = useState(
    Boolean(initialUser?.gstin)
  );
  const [companyName, setCompanyName] = useState(
    initialUser?.companyName ?? ""
  );
  const [gstin, setGstin] = useState(initialUser?.gstin ?? "");

  const [paymentMethod, setPaymentMethod] = useState<
    "RAZORPAY" | "RAZORPAY_LINK" | "COD"
  >(razorpayStatus.isConfigured ? "RAZORPAY" : "RAZORPAY_LINK");
  const [paymentReference, setPaymentReference] = useState("");
  const [portalPayModalOpen, setPortalPayModalOpen] = useState(false);
  const [portalModalError, setPortalModalError] = useState<string | null>(null);
  const [portalVisited, setPortalVisited] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [promoInput, setPromoInput] = useState(couponCode ?? "");
  const [promoStatus, setPromoStatus] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasValidPortalReference = razorpayPaymentRefSchema.safeParse(
    paymentReference.trim()
  ).success;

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
    storeState: warehouseState,
    shippingConfig,
  });

  useEffect(() => {
    if (!couponCode || subtotal <= 0) return;

    let cancelled = false;
    void fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponCode,
        subtotal,
        customerEmail: customerEmail || undefined,
        customerPhone: customerPhone || undefined,
      }),
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          valid?: boolean;
          code?: string;
          discountAmount?: number;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.valid) {
          applyCoupon(null, 0);
          setPromoStatus(
            data.error ?? `Coupon ${couponCode} is no longer valid for this order.`
          );
        } else if (
          typeof data.discountAmount === "number" &&
          Math.abs(data.discountAmount - discountAmount) > 0.01
        ) {
          applyCoupon(data.code ?? couponCode, data.discountAmount);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [
    couponCode,
    subtotal,
    discountAmount,
    customerEmail,
    customerPhone,
    applyCoupon,
  ]);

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

  const buildCheckoutPayload = (
    method: "RAZORPAY" | "RAZORPAY_LINK" | "COD",
    paymentRefOverride?: string
  ) => ({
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
    paymentMethod: method,
    paymentReference:
      method === "RAZORPAY_LINK"
        ? (paymentRefOverride ?? paymentReference).trim() || undefined
        : undefined,
    couponCode: couponCode ?? undefined,
  });

  const submitDirectOrder = async (
    method: "RAZORPAY_LINK" | "COD",
    paymentRefOverride?: string
  ) => {
    if (method === "RAZORPAY_LINK") {
      const candidateRef = (paymentRefOverride ?? paymentReference).trim();
      const refCheck = razorpayPaymentRefSchema.safeParse(candidateRef);
      if (!refCheck.success) {
        const msg =
          refCheck.error.issues[0]?.message ??
          "Complete payment on Razorpay.me first and enter your Razorpay Payment ID or 12-digit UPI UTR.";
        setPortalModalError(msg);
        setError(msg);
        return;
      }
    }

    setSubmitting(true);
    setError(null);
    setPortalModalError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildCheckoutPayload(method, paymentRefOverride)),
      });

      const data = (await res.json()) as {
        order?: { orderNumber: string };
        error?: string;
      };

      if (!res.ok || !data.order) {
        const errMsg = data.error ?? "Order placement failed.";
        setError(errMsg);
        if (method === "RAZORPAY_LINK") {
          setPortalModalError(errMsg);
        }
        return;
      }

      try {
        window.sessionStorage.setItem(
          "likestore_last_checkout_email",
          customerEmail.trim()
        );
      } catch {
        // ignore storage restrictions
      }
      setPortalPayModalOpen(false);
      clearCart();
      router.push(
        `/orders/${encodeURIComponent(data.order.orderNumber)}/confirmation`
      );
    } catch {
      const netMsg = "Network error while placing order.";
      setError(netMsg);
      if (method === "RAZORPAY_LINK") {
        setPortalModalError(netMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyPortalValue = async (
    value: string,
    target: "amount" | "link"
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      if (target === "amount") {
        setCopiedAmount(true);
        setTimeout(() => setCopiedAmount(false), 2000);
      } else {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    } catch {
      // ignore clipboard errors
    }
  };

  const recordPaymentFailure = async (
    razorpayOrderId: string,
    reason: string,
    razorpayPaymentId?: string
  ) => {
    try {
      await fetch("/api/payments/razorpay/failed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: razorpayPaymentId,
          reason,
        }),
      });
    } catch {
      // ignore telemetry error
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validateBeforePayment()) return;

    if (paymentMethod === "COD") {
      await submitDirectOrder("COD");
      return;
    }

    if (paymentMethod === "RAZORPAY_LINK") {
      if (!hasValidPortalReference) {
        setPortalModalError(null);
        setPortalPayModalOpen(true);
        return;
      }
      await submitDirectOrder("RAZORPAY_LINK");
      return;
    }

    // Real Razorpay Checkout initialization (order is created only AFTER payment succeeds)
    setSubmitting(true);
    try {
      const rzpRes = await fetch("/api/payments/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildCheckoutPayload("RAZORPAY")),
      });
      const rzpData = (await rzpRes.json()) as {
        configured?: boolean;
        keyId?: string;
        razorpayOrderId?: string;
        amountPaise?: number;
        currency?: string;
        error?: string;
      };

      if (
        !rzpRes.ok ||
        !rzpData.configured ||
        !rzpData.razorpayOrderId ||
        !rzpData.keyId
      ) {
        setError(
          rzpData.error ??
            "Razorpay online gateway is currently unavailable. Please configure Razorpay credentials or select Cash on Delivery."
        );
        setSubmitting(false);
        return;
      }

      const scriptLoaded = await loadRazorpayCheckoutScript();
      if (!scriptLoaded || !window.Razorpay) {
        setError(
          "Could not load Razorpay Checkout SDK. Verify network connectivity and retry."
        );
        setSubmitting(false);
        return;
      }

      const createdRzpOrderId = rzpData.razorpayOrderId;

      const normalizedDigits = customerPhone.replace(/\D/g, "").slice(-10);
      const rzp = new window.Razorpay({
        key: rzpData.keyId,
        amount:
          typeof rzpData.amountPaise === "number"
            ? rzpData.amountPaise
            : Math.round(summary.grandTotal * 100),
        currency: rzpData.currency ?? "INR",
        name: "Likedesign Cutters",
        description: `CNC Tooling Order (${items.reduce((s, i) => s + i.quantity, 0)} items)`,
        order_id: createdRzpOrderId,
        prefill: {
          name: customerName.trim(),
          email: customerEmail.trim(),
          contact: normalizedDigits.length === 10 ? `+91${normalizedDigits}` : customerPhone.trim(),
        },
        theme: { color: "#111827" },
        modal: {
          ondismiss: () => {
            void recordPaymentFailure(
              createdRzpOrderId,
              "Payment cancelled by customer"
            );
            setError(
              "Payment was cancelled. Your order has NOT been placed or confirmed — please complete payment to confirm your order."
            );
            setSubmitting(false);
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = (await verifyRes.json()) as {
              verified?: boolean;
              orderNumber?: string;
              error?: string;
            };
            if (!verifyRes.ok || !verifyData.verified || !verifyData.orderNumber) {
              setError(
                verifyData.error ??
                  "Payment signature verification failed. Order was not confirmed — please contact support."
              );
              setSubmitting(false);
              return;
            }
            clearCart();
            router.push(
              `/orders/${encodeURIComponent(verifyData.orderNumber)}/confirmation`
            );
          } catch {
            setError("Network error while verifying Razorpay payment.");
            setSubmitting(false);
          }
        },
      });

      rzp.on("payment.failed", (failureResp) => {
        const reason =
          failureResp.error?.description ??
          failureResp.error?.reason ??
          "Payment authorization declined";
        void recordPaymentFailure(
          failureResp.error?.metadata?.order_id ?? createdRzpOrderId,
          reason,
          failureResp.error?.metadata?.payment_id
        );
        setError(`Payment failed: ${reason}. Your order has NOT been confirmed.`);
        setSubmitting(false);
      });

      rzp.open();
    } catch {
      setError("Failed to start online payment.");
      setSubmitting(false);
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
              className="text-xs font-semibold text-[#D97706] hover:underline"
            >
              Have an account? Sign In / Mobile OTP →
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
                              ? "border-[#111827] bg-[#FAF6E8] font-semibold text-[#111827]"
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
                            ? "border-[#111827] bg-[#FAF6E8] font-semibold text-[#111827]"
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
                    placeholder="Plot 14, MIDC Industrial Area, Chakan"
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
                      placeholder="Pune"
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
                      placeholder="412105"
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
                  <Building2 className="h-4 w-4 text-[#111827]" />
                  3. GST Tax Invoice Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <label className="flex items-center gap-2.5 font-semibold text-[#111827] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={claimGstCredit}
                    onChange={(e) => setClaimGstCredit(e.target.checked)}
                    className="h-4 w-4 accent-[#111827]"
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
              <CardContent className="space-y-3 text-xs">
                {/* Instant Razorpay Checkout API Modal (shown first when API keys are configured) */}
                {razorpayStatus.isConfigured && (
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                      paymentMethod === "RAZORPAY"
                        ? "border-[#111827] bg-[#FAF6E8]/70"
                        : "border-[#E5E7EB] bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "RAZORPAY"}
                      onChange={() => setPaymentMethod("RAZORPAY")}
                      className="mt-0.5 accent-[#111827]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 font-bold text-[#111827]">
                          <CreditCard className="h-4 w-4 text-[#D97706]" />
                          Razorpay Instant Checkout (Auto-Verified)
                        </p>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            razorpayStatus.mode === "live"
                              ? "bg-[#ECFDF5] text-[#065F46]"
                              : "bg-[#FEF3C7] text-[#92400E]"
                          }`}
                        >
                          {razorpayStatus.mode === "live"
                            ? "Live"
                            : "Test Sandbox"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[#6B7280]">
                        Pay inside the instant Razorpay modal via UPI QR, GPay/PhonePe/Paytm, Cards, or NetBanking. Your order confirms automatically after payment succeeds.
                      </p>
                    </div>
                  </label>
                )}

                {/* Razorpay.me Owner Payment Portal (Pay First, Enter Reference) */}
                <div
                  className={`rounded-lg border transition-colors ${
                    paymentMethod === "RAZORPAY_LINK"
                      ? "border-[#0F2942] bg-[#FAF6E8]/70"
                      : "border-[#E5E7EB] bg-white"
                  }`}
                >
                  <label className="flex cursor-pointer items-start gap-3 p-3.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "RAZORPAY_LINK"}
                      onChange={() => setPaymentMethod("RAZORPAY_LINK")}
                      className="mt-0.5 accent-[#0F2942]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 font-bold text-[#111827]">
                          <CreditCard className="h-4 w-4 text-[#0F2942]" />
                          Pay Online via Razorpay.me Portal (UPI / QR / Cards / NetBanking)
                        </p>
                        <span className="rounded bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#065F46]">
                          Pay First
                        </span>
                      </div>
                      <p className="mt-0.5 text-[#4B5563]">
                        Pay directly to store owner{" "}
                        <strong className="text-[#111827]">@LIKEDESIGNCUTTERS</strong>{" "}
                        using{" "}
                        <span className="font-mono font-semibold text-[#0F2942]">
                          {paymentLink}
                        </span>
                        . Orders are NOT confirmed until payment is completed and verified.
                      </p>
                    </div>
                  </label>

                  {paymentMethod === "RAZORPAY_LINK" && (
                    <div className="mx-3.5 mb-3.5 space-y-3 rounded-md border border-[#E5E7EB] bg-white p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-2.5">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                            Exact Payable Amount
                          </p>
                          <p className="text-base font-extrabold text-[#111827]">
                            {formatINR(summary.grandTotal)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              void handleCopyPortalValue(
                                summary.grandTotal.toFixed(2),
                                "amount"
                              )
                            }
                            className="h-8 text-[11px]"
                          >
                            {copiedAmount ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#059669]" />
                                Copied Amount
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy Amount
                              </>
                            )}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              void handleCopyPortalValue(paymentLink, "link")
                            }
                            className="h-8 text-[11px]"
                          >
                            {copiedLink ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#059669]" />
                                Copied Link
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy Link
                              </>
                            )}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            className="h-8 bg-[#0F2942] text-[11px] text-white hover:bg-[#16324F]"
                            asChild
                          >
                            <a
                              href={paymentLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setPortalVisited(true)}
                            >
                              Open Razorpay.me Portal
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        </div>
                      </div>

                      <ol className="list-decimal space-y-1 pl-4 text-[11px] text-[#4B5563]">
                        <li>
                          Click <strong>Open Razorpay.me Portal</strong> to pay{" "}
                          <strong>{formatINR(summary.grandTotal)}</strong> directly to{" "}
                          <span className="font-mono font-semibold text-[#111827]">
                            {paymentLink}
                          </span>
                          .
                        </li>
                        <li>
                          Paste your <strong>Razorpay Payment ID</strong> (<code className="font-mono">pay_...</code>) or <strong>12-digit UPI UTR</strong> below (required before order placement; or click the checkout button to open the guided payment popup).
                        </li>
                      </ol>

                      <div className="space-y-1">
                        <Label
                          htmlFor="checkout-payment-ref"
                          className="text-[11px]"
                        >
                          Razorpay Payment ID / 12-Digit UPI UTR Reference *
                        </Label>
                        <Input
                          id="checkout-payment-ref"
                          value={paymentReference}
                          onChange={(e) => {
                            setPaymentReference(e.target.value);
                            setPortalModalError(null);
                          }}
                          placeholder="e.g. pay_Q1abcXYZ123456 or 432918273645"
                          className="h-8 font-mono text-xs"
                        />
                        {paymentReference.trim().length > 0 &&
                          !hasValidPortalReference && (
                            <p className="text-[11px] font-medium text-[#B45309]">
                              Enter a valid Razorpay Payment ID (e.g. pay_Q1abcXYZ123456) or 12-digit UPI UTR.
                            </p>
                          )}
                      </div>
                    </div>
                  )}
                </div>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                    paymentMethod === "COD"
                      ? "border-[#111827] bg-[#FAF6E8]/70"
                      : "border-[#E5E7EB] bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-0.5 accent-[#111827]"
                  />
                  <div className="flex-1">
                    <p className="flex items-center gap-1.5 font-bold text-[#111827]">
                      <Banknote className="h-4 w-4 text-[#D97706]" />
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
                    <p className="text-[11px] font-medium text-[#111827]">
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
                      <Truck className="h-3.5 w-3.5 text-[#111827]" />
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
                          <span>CGST (9% — {summary.storeState} Intra-State)</span>
                          <span className="font-mono text-[#111827]">
                            {formatINR(summary.cgstAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[#4B5563]">
                          <span>SGST (9% — {summary.storeState} Intra-State)</span>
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
                    ? "Processing Payment..."
                    : paymentMethod === "RAZORPAY"
                      ? `Pay ${formatINR(summary.grandTotal)} & Confirm Order`
                      : paymentMethod === "RAZORPAY_LINK"
                        ? hasValidPortalReference
                          ? `Submit Payment Ref & Place Order (${formatINR(summary.grandTotal)})`
                          : `Pay ${formatINR(summary.grandTotal)} via Razorpay.me First`
                        : `Place COD Order (${formatINR(summary.grandTotal)})`}
                </Button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6B7280]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#111827]" />
                  Atomic inventory check &amp; instant GST tax invoice
                </p>
              </CardContent>
            </Card>
          </div>
        </form>
      </div>

      {/* Pay-First Enforcement Modal for Razorpay.me Portal */}
      <Dialog
        open={portalPayModalOpen}
        onOpenChange={(open) => {
          if (!submitting) {
            setPortalPayModalOpen(open);
            setPortalModalError(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader className="bg-[#0F2942] text-white rounded-t-lg">
            <DialogTitle className="flex items-center justify-between pr-8 text-sm text-white">
              <span>Pay First via Razorpay.me</span>
              <span className="font-mono text-xs text-[#FFD400]">
                {formatINR(summary.grandTotal)}
              </span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 p-5 text-xs">
            <div className="flex items-start gap-2 rounded-md border border-[#F59E0B]/40 bg-[#FEF3C7] p-3 text-[#92400E]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Your order will <strong>not</strong> be placed or confirmed until you complete payment on Razorpay.me and submit your Payment ID or UPI UTR below.
              </p>
            </div>

            <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-[#6B7280]">
                    Step 1 · Pay Exact Amount
                  </p>
                  <p className="text-base font-extrabold text-[#111827]">
                    {formatINR(summary.grandTotal)}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void handleCopyPortalValue(
                      summary.grandTotal.toFixed(2),
                      "amount"
                    )
                  }
                  className="h-8 text-[11px]"
                >
                  {copiedAmount ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#059669]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Amount
                    </>
                  )}
                </Button>
              </div>

              <Button
                type="button"
                className="w-full bg-[#0F2942] text-white hover:bg-[#16324F]"
                asChild
              >
                <a
                  href={paymentLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setPortalVisited(true)}
                >
                  Open Razorpay.me &amp; Pay {formatINR(summary.grandTotal)}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
              {portalVisited && (
                <p className="text-[11px] font-medium text-[#065F46]">
                  Razorpay.me opened in a new tab. Once paid, enter your reference below.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="modal-payment-ref" className="text-xs font-bold">
                Step 2 · Razorpay Payment ID or 12-Digit UPI UTR *
              </Label>
              <Input
                id="modal-payment-ref"
                value={paymentReference}
                onChange={(e) => {
                  setPaymentReference(e.target.value);
                  setPortalModalError(null);
                }}
                placeholder="e.g. pay_Q1abcXYZ123456 or 432918273645"
                className="font-mono text-xs"
              />
              <p className="text-[11px] text-[#6B7280]">
                Copy the Payment ID (<code className="font-mono">pay_...</code>) from your Razorpay receipt or 12-digit UTR from your UPI app.
              </p>
            </div>

            {portalModalError && (
              <div className="rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] px-3 py-2 text-[11px] font-medium text-[#991B1B]">
                {portalModalError}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => {
                  setPortalPayModalOpen(false);
                  setPortalModalError(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={submitting || !hasValidPortalReference}
                onClick={() =>
                  void submitDirectOrder("RAZORPAY_LINK", paymentReference)
                }
                className="flex-1"
              >
                <Lock className="h-3.5 w-3.5" />
                {submitting
                  ? "Submitting Order..."
                  : "Submit Payment Ref & Place Order"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
