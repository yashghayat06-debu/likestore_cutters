export const INDIAN_STATES_AND_UTS = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
] as const;

export type IndianStateOrUT = (typeof INDIAN_STATES_AND_UTS)[number];

export interface ShippingConfig {
  tier1Max: number;
  baseFeeUnder500: number;
  midTierFee: number;
  freeThreshold: number;
  standardLabel: string;
  freeLabel: string;
}

export const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  tier1Max: 500,
  baseFeeUnder500: 100,
  midTierFee: 50,
  freeThreshold: 2000,
  standardLabel: "Standard Shipping",
  freeLabel: "Free Expedited Shipping",
};

export interface GstLineInput {
  unitPrice: number;
  quantity: number;
  gstRate?: number;
}

export interface OrderGstSummary {
  storeState: string;
  shippingState: string;
  isIntraState: boolean;
  subtotal: number;
  discountAmount: number;
  netItemsTotal: number;
  taxableValue: number;
  totalGst: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  shippingFee: number;
  shippingLabel: string;
  grandTotal: number;
}

export function roundINR(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getStoreWarehouseState(): string {
  return (process.env.STORE_STATE ?? "Maharashtra").trim() || "Maharashtra";
}

/**
 * Tiered shipping calculation defaulting to AGENTS.md thresholds:
 * - Subtotal <= ₹500.00 -> ₹100.00 Standard Shipping
 * - Subtotal > ₹500.00 and <= ₹2,000.00 -> ₹50.00 Standard Shipping
 * - Subtotal > ₹2,000.00 -> ₹0.00 Free Expedited Shipping
 */
export function calculateTieredShipping(
  subtotal: number,
  config: ShippingConfig = DEFAULT_SHIPPING_CONFIG
): {
  fee: number;
  label: string;
  isFree: boolean;
} {
  if (subtotal <= 0) {
    return { fee: 0, label: config.standardLabel, isFree: false };
  }
  if (subtotal <= config.tier1Max) {
    return {
      fee: config.baseFeeUnder500,
      label: config.standardLabel,
      isFree: false,
    };
  }
  if (subtotal <= config.freeThreshold) {
    return {
      fee: config.midTierFee,
      label: config.standardLabel,
      isFree: false,
    };
  }
  return { fee: 0, label: config.freeLabel, isFree: true };
}

/**
 * Extracts GST-inclusive base taxable value and intra-state CGST/SGST vs inter-state IGST.
 */
export function calculateOrderGstSummary(params: {
  items: GstLineInput[];
  discountAmount?: number;
  shippingState: string;
  storeState?: string;
  shippingConfig?: ShippingConfig;
}): OrderGstSummary {
  const storeState = (params.storeState ?? getStoreWarehouseState()).trim();
  const shippingState = params.shippingState.trim() || storeState;
  const isIntraState =
    shippingState.toLowerCase() === storeState.toLowerCase();

  const subtotal = roundINR(
    params.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    )
  );

  const rawDiscount = params.discountAmount ?? 0;
  const discountAmount = roundINR(
    Math.min(Math.max(0, rawDiscount), subtotal)
  );
  const netItemsTotal = roundINR(Math.max(0, subtotal - discountAmount));

  let taxableValue = 0;
  if (subtotal > 0 && netItemsTotal > 0) {
    const discountFactor = netItemsTotal / subtotal;
    for (const item of params.items) {
      const rate = item.gstRate ?? 18;
      const lineInclusive = item.unitPrice * item.quantity * discountFactor;
      const lineBase = lineInclusive / (1 + rate / 100);
      taxableValue += lineBase;
    }
    taxableValue = roundINR(taxableValue);
  }

  const totalGst = roundINR(Math.max(0, netItemsTotal - taxableValue));

  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;

  if (isIntraState) {
    cgstAmount = roundINR(totalGst / 2);
    sgstAmount = roundINR(totalGst - cgstAmount);
  } else {
    igstAmount = totalGst;
  }

  const shipping = calculateTieredShipping(
    subtotal,
    params.shippingConfig ?? DEFAULT_SHIPPING_CONFIG
  );
  const grandTotal = roundINR(netItemsTotal + shipping.fee);

  return {
    storeState,
    shippingState,
    isIntraState,
    subtotal,
    discountAmount,
    netItemsTotal,
    taxableValue,
    totalGst,
    cgstAmount,
    sgstAmount,
    igstAmount,
    shippingFee: shipping.fee,
    shippingLabel: shipping.label,
    grandTotal,
  };
}
