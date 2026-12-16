"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/format";
import { OWNER_RAZORPAY_PAYMENT_LINK } from "@/lib/payment-constants";
import { razorpayPaymentRefSchema } from "@/lib/validators";

interface RazorpayLinkPaymentPanelProps {
  orderNumber: string;
  totalAmount: number;
  paymentLink?: string;
  paymentMethod: string;
  paymentStatus: string;
  existingReference?: string | null;
  isSignedInOwner?: boolean;
}

const emptySubscribe = () => () => {};

function getRecentCheckoutEmail(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.sessionStorage.getItem("likestore_last_checkout_email") ?? "";
  } catch {
    return "";
  }
}

export function RazorpayLinkPaymentPanel({
  orderNumber,
  totalAmount,
  paymentLink = OWNER_RAZORPAY_PAYMENT_LINK,
  paymentMethod,
  paymentStatus,
  existingReference,
  isSignedInOwner = false,
}: RazorpayLinkPaymentPanelProps) {
  const router = useRouter();
  const [reference, setReference] = useState(existingReference ?? "");
  const recentEmail = useSyncExternalStore(
    emptySubscribe,
    getRecentCheckoutEmail,
    () => ""
  );
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  const effectiveConfirmEmail = confirmEmail ?? (isSignedInOwner ? "" : recentEmail);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  if (paymentStatus === "PAID" || paymentStatus === "REFUNDED") {
    return null;
  }

  const handleCopy = async (text: string, which: "amount" | "order") => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === "amount") {
        setCopiedAmount(true);
        setTimeout(() => setCopiedAmount(false), 2000);
      } else {
        setCopiedOrder(true);
        setTimeout(() => setCopiedOrder(false), 2000);
      }
    } catch {
      // ignore clipboard denial
    }
  };

  const handleSaveReference = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const refCheck = razorpayPaymentRefSchema.safeParse(reference.trim());
    if (!refCheck.success) {
      setFeedback({
        ok: false,
        text:
          refCheck.error.issues[0]?.message ??
          "Enter your Razorpay Payment ID (e.g. pay_...) or 12-digit UPI UTR.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderNumber)}/payment-reference`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentReference: refCheck.data,
            customerEmail: effectiveConfirmEmail.trim() || undefined,
          }),
        }
      );
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setFeedback({
          ok: false,
          text:
            data.error ?? "Unable to attach payment reference to this order.",
        });
        return;
      }
      setFeedback({
        ok: true,
        text:
          data.message ??
          "Payment reference saved! Your order will be confirmed once payment receipt is verified.",
      });
      router.refresh();
    } catch {
      setFeedback({
        ok: false,
        text: "Network error submitting payment reference.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-md border border-[#0F2942]/25 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CreditCard className="h-5 w-5 text-[#0F2942]" />
            <h2 className="text-base font-extrabold text-[#111827]">
              Pay Online via Owner Razorpay.me Portal
            </h2>
            <Badge variant="newArrival">
              {existingReference
                ? "Payment Reference Submitted"
                : paymentMethod === "COD"
                  ? "Optional Prepayment"
                  : "Awaiting Online Payment"}
            </Badge>
          </div>
          <p className="text-xs text-[#4B5563]">
            Complete your UPI, Card, or NetBanking payment directly to{" "}
            <strong className="text-[#111827]">@LIKEDESIGNCUTTERS</strong> via{" "}
            <a
              href={paymentLink}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono font-semibold text-[#0F2942] underline"
            >
              {paymentLink}
            </a>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleCopy(totalAmount.toFixed(2), "amount")}
          >
            {copiedAmount ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#059669]" />
                Copied {formatINR(totalAmount)}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Amount ({formatINR(totalAmount)})
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleCopy(orderNumber, "order")}
          >
            {copiedOrder ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#059669]" />
                Copied {orderNumber}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy {orderNumber}
              </>
            )}
          </Button>

          <Button
            size="sm"
            className="bg-[#0F2942] text-white hover:bg-[#16324F]"
            asChild
          >
            <a href={paymentLink} target="_blank" rel="noopener noreferrer">
              Pay {formatINR(totalAmount)} Now
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Button>
        </div>
      </div>

      <form
        onSubmit={(e) => void handleSaveReference(e)}
        className="mt-4 space-y-3 text-xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div
            className={
              isSignedInOwner ? "space-y-1 sm:col-span-9" : "space-y-1 sm:col-span-5"
            }
          >
            <Label htmlFor="confirmation-payment-ref">
              Razorpay Payment ID / 12-Digit UPI UTR Reference
            </Label>
            <Input
              id="confirmation-payment-ref"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. pay_Q1abcXYZ or 432918273645"
              className="font-mono text-xs"
            />
          </div>

          {!isSignedInOwner && (
            <div className="space-y-1 sm:col-span-4">
              <Label htmlFor="confirmation-email">Billing Email (to verify)</Label>
              <Input
                id="confirmation-email"
                type="email"
                required
                value={effectiveConfirmEmail}
                onChange={(e) => setConfirmEmail(e.target.value)}
                placeholder="billing@company.com"
                className="text-xs"
              />
            </div>
          )}

          <div className="sm:col-span-3">
            <Button
              type="submit"
              variant="outline"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? "Submitting..." : "Submit Payment Ref"}
            </Button>
          </div>
        </div>

        {existingReference && (
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#065F46]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            Recorded reference:{" "}
            <span className="font-mono">{existingReference}</span> (Owner
            verification pending)
          </p>
        )}

        {feedback && (
          <div
            className={`rounded border px-3 py-2 text-[11px] font-medium ${
              feedback.ok
                ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                : "border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <p className="flex items-center gap-1.5 text-[11px] text-[#6B7280]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0F2942]" />
          Mention Order ID <strong>{orderNumber}</strong> in payment notes if
          prompted on Razorpay.me.
        </p>
      </form>
    </div>
  );
}
