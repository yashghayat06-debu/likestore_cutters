import crypto from "node:crypto";
import Razorpay from "razorpay";
import {
  OWNER_RAZORPAY_PAYMENT_LINK,
  sanitizeRazorpayPaymentLink,
} from "@/lib/payment-constants";

export { OWNER_RAZORPAY_PAYMENT_LINK };

export function getOwnerRazorpayPaymentLink(): string {
  return sanitizeRazorpayPaymentLink(process.env.RAZORPAY_PAYMENT_LINK);
}

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  isConfigured: boolean;
  mode: "live" | "test" | "unconfigured";
  maskedKeyId: string | null;
}

function isRealValue(val: string): boolean {
  if (!val) return false;
  const lower = val.toLowerCase();
  return (
    !lower.includes("replace") &&
    !lower.includes("your_") &&
    !lower.includes("example") &&
    val.length >= 10
  );
}

export function getRazorpayConfig(): RazorpayConfig {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? "";

  const validKeyPrefix =
    keyId.startsWith("rzp_test_") || keyId.startsWith("rzp_live_");
  const isConfigured =
    validKeyPrefix && isRealValue(keyId) && isRealValue(keySecret);

  const mode = !isConfigured
    ? "unconfigured"
    : keyId.startsWith("rzp_live_")
      ? "live"
      : "test";

  const maskedKeyId = isConfigured
    ? `${keyId.slice(0, 12)}****${keyId.slice(-4)}`
    : null;

  return {
    keyId,
    keySecret,
    webhookSecret,
    isConfigured,
    mode,
    maskedKeyId,
  };
}

export function getRazorpayClient(): Razorpay | null {
  const cfg = getRazorpayConfig();
  if (!cfg.isConfigured) return null;
  return new Razorpay({
    key_id: cfg.keyId,
    key_secret: cfg.keySecret,
  });
}

export function computeRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  secret: string
): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  providedSignature: string
): boolean {
  const { keySecret, isConfigured } = getRazorpayConfig();
  if (!isConfigured) return false;
  const expected = computeRazorpaySignature(
    razorpayOrderId,
    razorpayPaymentId,
    keySecret
  );
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(providedSignature.trim(), "utf8");
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  providedSignature: string
): boolean {
  const { webhookSecret } = getRazorpayConfig();
  if (!webhookSecret || !providedSignature) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(providedSignature.trim(), "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
