export const OWNER_RAZORPAY_PAYMENT_LINK =
  "https://razorpay.me/@LIKEDESIGNCUTTERS";

export function sanitizeRazorpayPaymentLink(raw?: string | null): string {
  const trimmed = raw?.trim();
  if (!trimmed) return OWNER_RAZORPAY_PAYMENT_LINK;
  try {
    const url = new URL(trimmed);
    if (
      url.protocol === "https:" &&
      (url.hostname === "razorpay.me" ||
        url.hostname.endsWith(".razorpay.me") ||
        url.hostname === "rzp.io")
    ) {
      return url.toString();
    }
  } catch {
    // fallback to owner default link
  }
  return OWNER_RAZORPAY_PAYMENT_LINK;
}

export function formatPaymentMethodLabel(method: string): string {
  switch (method) {
    case "RAZORPAY":
      return "Razorpay Checkout";
    case "RAZORPAY_LINK":
      return "Razorpay.me Payment Portal";
    case "COD":
      return "Cash on Delivery";
    default:
      return method;
  }
}
