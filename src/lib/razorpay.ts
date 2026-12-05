import crypto from "node:crypto";

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  isDemoMode: boolean;
}

export function getRazorpayConfig(): RazorpayConfig {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";
  if (keyId && keySecret) {
    return {
      keyId,
      keySecret,
      isDemoMode: false,
    };
  }
  const fallbackSecret =
    process.env.AUTH_SECRET?.trim() ||
    "jaibros-hmrpl-industrial-tooling-dev-secret-key-2026";
  return {
    keyId: "rzp_test_jaibros_demo",
    keySecret: fallbackSecret,
    isDemoMode: true,
  };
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
  const { keySecret } = getRazorpayConfig();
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
