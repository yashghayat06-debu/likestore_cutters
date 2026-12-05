import assert from "node:assert/strict";
import {
  calculateOrderGstSummary,
  calculateTieredShipping,
  INDIAN_STATES_AND_UTS,
} from "../src/lib/gst";

// 1. Verify all 28 States + 8 UTs = 36 entries
assert.equal(INDIAN_STATES_AND_UTS.length, 36, "Expected 36 Indian states and UTs");

// 2. Verify shipping tiers
assert.equal(calculateTieredShipping(181).fee, 100);
assert.equal(calculateTieredShipping(500).fee, 100);
assert.equal(calculateTieredShipping(501).fee, 50);
assert.equal(calculateTieredShipping(2000).fee, 50);
assert.equal(calculateTieredShipping(2001).fee, 0);
assert.equal(calculateTieredShipping(4825).fee, 0);

// 3. Verify intra-state Delhi GST extraction (11IR ₹4,825.00 inclusive @ 18% GST)
const delhiSummary = calculateOrderGstSummary({
  items: [{ unitPrice: 4825, quantity: 1, gstRate: 18 }],
  discountAmount: 0,
  shippingState: "Delhi",
  storeState: "Delhi",
});

assert.equal(delhiSummary.isIntraState, true);
assert.equal(delhiSummary.taxableValue, 4088.98);
assert.equal(delhiSummary.totalGst, 736.02);
assert.equal(delhiSummary.cgstAmount, 368.01);
assert.equal(delhiSummary.sgstAmount, 368.01);
assert.equal(delhiSummary.igstAmount, 0);
assert.equal(delhiSummary.shippingFee, 0);
assert.equal(delhiSummary.grandTotal, 4825);
assert.equal(
  Number(
    (
      delhiSummary.taxableValue +
      delhiSummary.cgstAmount +
      delhiSummary.sgstAmount
    ).toFixed(2)
  ),
  delhiSummary.netItemsTotal
);

// 4. Verify inter-state Maharashtra GST extraction with FIRST100 discount + ₹50 shipping tier
const mhSummary = calculateOrderGstSummary({
  items: [{ unitPrice: 1280, quantity: 1, gstRate: 18 }],
  discountAmount: 100,
  shippingState: "Maharashtra",
  storeState: "Delhi",
});

assert.equal(mhSummary.isIntraState, false);
assert.equal(mhSummary.netItemsTotal, 1180);
assert.equal(mhSummary.taxableValue, 1000);
assert.equal(mhSummary.totalGst, 180);
assert.equal(mhSummary.cgstAmount, 0);
assert.equal(mhSummary.sgstAmount, 0);
assert.equal(mhSummary.igstAmount, 180);
assert.equal(mhSummary.shippingFee, 50);
assert.equal(mhSummary.grandTotal, 1230);

console.log("GST & Tiered Shipping Math Verification PASSED:", {
  delhiSummary,
  mhSummary,
});
