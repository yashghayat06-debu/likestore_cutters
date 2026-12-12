import {
  DEFAULT_SHIPPING_CONFIG,
  type ShippingConfig,
} from "@/lib/gst";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const DEFAULT_PRODUCT_IMAGE =
  "/images/categories/machine-tools-accessories.svg";

/**
 * Formats an amount in Indian Rupees: `₹ 4,825.00`.
 */
export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `₹ ${inrFormatter.format(safeAmount)}`;
}

export interface ShippingQuote {
  fee: number;
  label: string;
  isFree: boolean;
  nextTierRemaining: number | null;
}

/**
 * Deterministic tiered shipping calculation:
 * - Subtotal <= ₹500.00 -> ₹100.00 Standard Shipping
 * - Subtotal > ₹500.00 and <= ₹2,000.00 -> ₹50.00 Standard Shipping
 * - Subtotal > ₹2,000.00 -> ₹0.00 Free Expedited Shipping
 */
export function calculateShipping(
  subtotal: number,
  config: ShippingConfig = DEFAULT_SHIPPING_CONFIG
): ShippingQuote {
  if (subtotal <= 0) {
    return {
      fee: 0,
      label: config.standardLabel,
      isFree: false,
      nextTierRemaining: Number((config.freeThreshold + 0.01).toFixed(2)),
    };
  }
  if (subtotal <= config.tier1Max) {
    return {
      fee: config.baseFeeUnder500,
      label: config.standardLabel,
      isFree: false,
      nextTierRemaining: Number((config.tier1Max + 0.01 - subtotal).toFixed(2)),
    };
  }
  if (subtotal <= config.freeThreshold) {
    return {
      fee: config.midTierFee,
      label: config.standardLabel,
      isFree: false,
      nextTierRemaining: Number(
        (config.freeThreshold + 0.01 - subtotal).toFixed(2)
      ),
    };
  }
  return {
    fee: 0,
    label: config.freeLabel,
    isFree: true,
    nextTierRemaining: null,
  };
}

export interface GstBreakdown {
  gstRate: number;
  totalGst: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateGstBreakdown(
  taxableAmount: number,
  gstRate = 18,
  isIntraState = true
): GstBreakdown {
  const totalGst = roundCurrency((taxableAmount * gstRate) / 100);
  if (isIntraState) {
    const cgstAmount = roundCurrency(totalGst / 2);
    const sgstAmount = roundCurrency(totalGst - cgstAmount);
    return {
      gstRate,
      totalGst,
      cgstAmount,
      sgstAmount,
      igstAmount: 0,
    };
  }
  return {
    gstRate,
    totalGst,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: totalGst,
  };
}

export function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function twoDigitsToWords(n: number): string {
  if (n === 0) return "";
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one ? `${TENS[ten]} ${ONES[one]}` : TENS[ten];
}

function threeDigitsToWords(n: number): string {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`);
  if (rest > 0) parts.push(twoDigitsToWords(rest));
  return parts.join(" ");
}

export function amountInWordsINR(amount: number): string {
  const safe = Math.max(0, Math.round(amount * 100) / 100);
  const rupees = Math.floor(safe);
  const paise = Math.round((safe - rupees) * 100);

  if (rupees === 0 && paise === 0) {
    return "Zero Rupees Only";
  }

  const parts: string[] = [];
  let rem = rupees;
  const crore = Math.floor(rem / 10000000);
  rem %= 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;

  if (crore > 0) parts.push(`${twoDigitsToWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (rem > 0) parts.push(threeDigitsToWords(rem));

  const rupeeText =
    parts.length > 0 ? `${parts.join(" ")} Rupees` : "Zero Rupees";
  const paiseText =
    paise > 0 ? ` and ${twoDigitsToWords(paise)} Paise` : "";

  return `${rupeeText}${paiseText} Only`;
}
