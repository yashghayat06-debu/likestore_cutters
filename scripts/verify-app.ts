import assert from "node:assert/strict";
import crypto from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hashPassword, verifyPassword } from "../src/lib/auth";
import { signSessionToken, verifySessionToken } from "../src/lib/session-token";
import { calculateShipping } from "../src/lib/format";
import { calculateOrderGstSummary } from "../src/lib/gst";
import { computeRazorpaySignature } from "../src/lib/razorpay";
import { checkRateLimit } from "../src/lib/rate-limit";

const prisma = new PrismaClient();

async function runCoreChecks() {
  console.log("=== 1. Database Connectivity & Seed Verification ===");
  const [
    categories,
    brands,
    products,
    variants,
    banners,
    settings,
    coupons,
    adminCount,
    customerCount,
    orders,
    legacyUsers,
  ] = await Promise.all([
    prisma.category.count(),
    prisma.brand.count(),
    prisma.product.count(),
    prisma.productVariant.count(),
    prisma.heroBanner.count(),
    prisma.storeSetting.count(),
    prisma.coupon.count(),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.count(),
    prisma.user.count({
      where: {
        OR: [
          { email: { contains: "jaibros" } },
          { name: { contains: "Jaibros" } },
        ],
      },
    }),
  ]);

  assert(categories >= 12, `Expected >= 12 categories, got ${categories}`);
  assert(brands >= 8, `Expected >= 8 brands, got ${brands}`);
  assert(products >= 20, `Expected >= 20 products, got ${products}`);
  assert(variants >= 24, `Expected >= 24 variants, got ${variants}`);
  assert(banners >= 1, `Expected >= 1 hero banners, got ${banners}`);
  assert(settings >= 2, `Expected >= 2 store settings, got ${settings}`);
  assert(coupons >= 1, `Expected >= 1 coupons, got ${coupons}`);
  assert(adminCount >= 1, `Expected >= 1 admin user, got ${adminCount}`);
  assert(customerCount >= 1, `Expected >= 1 customer user, got ${customerCount}`);
  assert(orders >= 1, `Expected >= 1 seeded orders, got ${orders}`);
  assert.equal(legacyUsers, 0, "Expected zero legacy Jaibros user accounts");

  console.log(
    `DB OK: ${categories} categories, ${brands} brands, ${products} products (${variants} variants), ${banners} banners, ${adminCount} admin, ${customerCount} customers, ${orders} orders.`
  );

  console.log("=== 2. Deterministic Tiered Shipping & GST Tax Calculation ===");
  assert.equal(calculateShipping(499).fee, 100);
  assert.equal(calculateShipping(500).fee, 100);
  assert.equal(calculateShipping(500.01).fee, 50);
  assert.equal(calculateShipping(2000).fee, 50);
  assert.equal(calculateShipping(2000.01).fee, 0);

  const intra = calculateOrderGstSummary({
    items: [{ unitPrice: 1180, quantity: 1, gstRate: 18 }],
    shippingState: "Delhi",
    storeState: "Delhi",
  });
  assert.equal(intra.isIntraState, true);
  assert.equal(intra.cgstAmount, 90);
  assert.equal(intra.sgstAmount, 90);
  assert.equal(intra.igstAmount, 0);
  assert.equal(intra.shippingFee, 50);
  assert.equal(intra.grandTotal, 1230);

  const inter = calculateOrderGstSummary({
    items: [{ unitPrice: 2360, quantity: 1, gstRate: 18 }],
    shippingState: "Maharashtra",
    storeState: "Delhi",
  });
  assert.equal(inter.isIntraState, false);
  assert.equal(inter.cgstAmount, 0);
  assert.equal(inter.sgstAmount, 0);
  assert.equal(inter.igstAmount, 360);
  assert.equal(inter.shippingFee, 0);
  assert.equal(inter.grandTotal, 2360);
  console.log("Shipping & GST calculations OK.");

  console.log("=== 3. Password Hashing, JWT Sessions, Rate Limiting & Razorpay HMAC ===");
  const hashed = await hashPassword("Workshop@2026");
  assert(await verifyPassword("Workshop@2026", hashed), "Password hash verification failed");
  assert(!(await verifyPassword("WrongPassword", hashed)), "Wrong password should fail");

  const token = await signSessionToken({
    userId: "test_user_1",
    email: "buyer@precision.in",
    name: "Test Buyer",
    role: "CUSTOMER",
  });
  const verifiedPayload = await verifySessionToken(token);
  assert(verifiedPayload?.userId === "test_user_1");
  assert(verifiedPayload?.role === "CUSTOMER");

  const key = `verify:${crypto.randomUUID()}`;
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, false);

  const testSecret = "rzp_test_hmac_secret";
  const sig = computeRazorpaySignature("order_ABC123", "pay_XYZ789", testSecret);
  assert.equal(sig.length, 64);
  console.log("Auth, rate limit, and Razorpay HMAC crypto OK.");
}

async function runHttpChecks(baseUrl: string) {
  console.log(`=== 4. Live HTTP API & RBAC Verification against ${baseUrl} ===`);

  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200, "/api/health failed");

  const searchRes = await fetch(`${baseUrl}/api/search?q=BT40`);
  assert.equal(searchRes.status, 200, "/api/search?q=BT40 failed");
  const searchJson = (await searchRes.json()) as { results: Array<{ slug: string }> };
  assert(searchJson.results.length > 0, "Expected search results for BT40");

  // Fake demo endpoint must no longer exist
  const demoRes = await fetch(`${baseUrl}/api/payments/razorpay/demo-complete`, {
    method: "POST",
    headers: { Origin: baseUrl, "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(demoRes.status, 404, "Fake demo-complete endpoint must remain removed (404)");

  // Customer login via mobile/email
  const custLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { Origin: baseUrl, "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "rajesh.sharma@precisioncnc.in",
      password: "Customer@123",
      portal: "CUSTOMER",
    }),
  });
  assert.equal(custLoginRes.status, 200, "Customer login failed");
  const custCookie = custLoginRes.headers.get("set-cookie")?.split(";")[0] ?? "";
  assert(custCookie.includes("likestore_session="), "Expected likestore_session cookie");

  // Customer must be blocked from Admin APIs (403)
  const forbiddenAdminRes = await fetch(`${baseUrl}/api/admin/customers`, {
    headers: { Cookie: custCookie },
  });
  assert.equal(
    forbiddenAdminRes.status,
    403,
    `Customer accessing admin endpoint returned ${forbiddenAdminRes.status} instead of 403`
  );

  // Customer must not be able to hit admin portal login with portal CUSTOMER check
  const adminBlockedCustomerPortal = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { Origin: baseUrl, "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "admin@likestorecutters.in",
      password: process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim() || "Admin@12345",
      portal: "CUSTOMER",
    }),
  });
  assert.equal(
    adminBlockedCustomerPortal.status,
    403,
    "Admin account should be blocked from customer login portal"
  );

  // Admin login and authorized API read
  const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { Origin: baseUrl, "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "admin@likestorecutters.in",
      password: process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim() || "Admin@12345",
      portal: "ADMIN",
    }),
  });
  assert.equal(adminLoginRes.status, 200, "Admin login failed");
  const adminCookie = adminLoginRes.headers.get("set-cookie")?.split(";")[0] ?? "";

  const adminCustomersRes = await fetch(`${baseUrl}/api/admin/customers`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(adminCustomersRes.status, 200, "Admin customers fetch failed");

  const adminSettingsRes = await fetch(`${baseUrl}/api/admin/settings`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(adminSettingsRes.status, 200, "Admin settings fetch failed");

  // Unconfigured Razorpay create-order returns 503 honestly
  const sampleVariant = await prisma.productVariant.findFirst({
    where: { stockQty: { gte: 2 } },
  });
  assert(sampleVariant, "Expected at least one stocked product variant");

  if (!process.env.RAZORPAY_KEY_ID?.trim()) {
    const rzpCreateRes = await fetch(`${baseUrl}/api/payments/razorpay/create-order`, {
      method: "POST",
      headers: {
        Origin: baseUrl,
        "Content-Type": "application/json",
        Cookie: custCookie,
      },
      body: JSON.stringify({
        customerName: "Verification Buyer",
        customerEmail: "rajesh.sharma@precisioncnc.in",
        customerPhone: "9811000002",
        shippingAddress: {
          fullName: "Verification Buyer",
          phone: "9811000002",
          line1: "Plot 10, Okhla Phase II",
          city: "New Delhi",
          state: "Delhi",
          pincode: "110020",
        },
        items: [{ variantId: sampleVariant.id, quantity: 1 }],
        paymentMethod: "RAZORPAY",
      }),
    });
    assert.equal(
      rzpCreateRes.status,
      503,
      `Expected 503 when Razorpay keys are unset, got ${rzpCreateRes.status}`
    );
  }

  // Test COD order creation -> Track order -> Clean up test order & stock
  const beforeStock = sampleVariant.stockQty;
  const codOrderRes = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: {
      Origin: baseUrl,
      "Content-Type": "application/json",
      Cookie: custCookie,
    },
    body: JSON.stringify({
      customerName: "Verification Buyer",
      customerEmail: "rajesh.sharma@precisioncnc.in",
      customerPhone: "9811000002",
      shippingAddress: {
        fullName: "Verification Buyer",
        phone: "9811000002",
        line1: "Plot 10, Okhla Phase II",
        city: "New Delhi",
        state: "Delhi",
        pincode: "110020",
      },
      items: [{ variantId: sampleVariant.id, quantity: 1 }],
      paymentMethod: "COD",
    }),
  });
  assert.equal(codOrderRes.status, 201, "COD order creation failed");
  const codJson = (await codOrderRes.json()) as {
    order: { id: string; orderNumber: string };
  };
  assert(
    codJson.order.orderNumber.startsWith("#LSC"),
    `Expected #LSC order number, got ${codJson.order.orderNumber}`
  );

  // Verify stock decremented
  const afterOrderVariant = await prisma.productVariant.findUnique({
    where: { id: sampleVariant.id },
  });
  assert.equal(afterOrderVariant?.stockQty, beforeStock - 1, "Stock did not decrement atomically");

  // Verify order tracking works
  const trackRes = await fetch(
    `${baseUrl}/api/orders/track?orderNumber=${encodeURIComponent(
      codJson.order.orderNumber
    )}&contact=9811000002`
  );
  assert.equal(trackRes.status, 200, "Order tracking failed for created order");

  // Verify printable GST invoice page renders 200 OK
  const invRes = await fetch(
    `${baseUrl}/orders/${encodeURIComponent(codJson.order.orderNumber)}/invoice`
  );
  assert.equal(invRes.status, 200, "Invoice route failed");

  // Clean up COD test order & restore stock cleanly
  await prisma.$transaction([
    prisma.paymentTransaction.deleteMany({ where: { orderId: codJson.order.id } }),
    prisma.orderItem.deleteMany({ where: { orderId: codJson.order.id } }),
    prisma.order.delete({ where: { id: codJson.order.id } }),
    prisma.productVariant.update({
      where: { id: sampleVariant.id },
      data: { stockQty: beforeStock },
    }),
  ]);

  // Verify Checkout exposes owner Razorpay.me portal link & RAZORPAY_LINK order flow works
  const checkoutRes = await fetch(`${baseUrl}/checkout`);
  assert.equal(checkoutRes.status, 200, "Checkout route failed");
  const checkoutHtml = await checkoutRes.text();
  assert(
    checkoutHtml.includes("https://razorpay.me/@LIKEDESIGNCUTTERS"),
    "Checkout page missing owner Razorpay.me payment portal link"
  );

  const unpaidLinkRes = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: baseUrl,
    },
    body: JSON.stringify({
      customerName: "Razorpay Link Buyer",
      customerEmail: "razorpaylink.buyer@precisioncnc.in",
      customerPhone: "9811000003",
      shippingAddress: {
        fullName: "Razorpay Link Buyer",
        phone: "9811000003",
        line1: "Plot 12, Industrial Area",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560058",
      },
      items: [{ variantId: sampleVariant.id, quantity: 1 }],
      paymentMethod: "RAZORPAY_LINK",
    }),
  });
  assert.equal(
    unpaidLinkRes.status,
    400,
    "RAZORPAY_LINK without payment reference must be rejected (400)"
  );

  const linkOrderRes = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: baseUrl,
    },
    body: JSON.stringify({
      customerName: "Razorpay Link Buyer",
      customerEmail: "razorpaylink.buyer@precisioncnc.in",
      customerPhone: "9811000003",
      shippingAddress: {
        fullName: "Razorpay Link Buyer",
        phone: "9811000003",
        line1: "Plot 12, Industrial Area",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560058",
      },
      items: [{ variantId: sampleVariant.id, quantity: 1 }],
      paymentMethod: "RAZORPAY_LINK",
      paymentReference: `pay_Verify${Date.now()}`,
    }),
  });
  assert.equal(linkOrderRes.status, 201, "RAZORPAY_LINK order creation failed");
  const linkJson = (await linkOrderRes.json()) as {
    order: {
      id: string;
      orderNumber: string;
      paymentMethod: string;
      fulfillmentStatus: string;
      paymentStatus: string;
    };
  };
  assert.equal(linkJson.order.paymentMethod, "RAZORPAY_LINK");
  assert.equal(linkJson.order.fulfillmentStatus, "PENDING_PAYMENT");
  assert.equal(linkJson.order.paymentStatus, "PENDING");

  const payRefRes = await fetch(
    `${baseUrl}/api/orders/${encodeURIComponent(linkJson.order.orderNumber)}/payment-reference`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: baseUrl,
      },
      body: JSON.stringify({
        paymentReference: `verify_utr_${Date.now()}`,
        customerEmail: "razorpaylink.buyer@precisioncnc.in",
      }),
    }
  );
  assert.equal(payRefRes.status, 200, "Payment reference submission failed");

  const confirmRes = await fetch(
    `${baseUrl}/orders/${encodeURIComponent(linkJson.order.orderNumber)}/confirmation`
  );
  assert.equal(confirmRes.status, 200, "Order confirmation route failed");
  const confirmHtml = await confirmRes.text();
  assert(
    !confirmHtml.includes("Order Confirmed:"),
    "Unverified RAZORPAY_LINK confirmation page must NOT show Order Confirmed"
  );
  assert(
    confirmHtml.includes("Payment Verification Pending:"),
    "Unverified RAZORPAY_LINK page must show Payment Verification Pending"
  );
  assert(
    confirmHtml.includes("https://razorpay.me/@LIKEDESIGNCUTTERS"),
    "Order confirmation missing owner Razorpay.me link"
  );

  await prisma.$transaction([
    prisma.paymentTransaction.deleteMany({ where: { orderId: linkJson.order.id } }),
    prisma.orderItem.deleteMany({ where: { orderId: linkJson.order.id } }),
    prisma.order.delete({ where: { id: linkJson.order.id } }),
    prisma.productVariant.update({
      where: { id: sampleVariant.id },
      data: { stockQty: beforeStock },
    }),
  ]);

  console.log(
    `Live HTTP API, COD (${codJson.order.orderNumber}), Razorpay.me (${linkJson.order.orderNumber}), Invoice, & RBAC checks OK.`
  );
}

async function main() {
  const withHttp = process.argv.includes("--with-http");
  const baseUrl = process.env.VERIFY_BASE_URL?.trim() || "http://localhost:3000";

  await runCoreChecks();
  if (withHttp) {
    await runHttpChecks(baseUrl);
  }
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error("Verification failed:", err);
  await prisma.$disconnect();
  process.exit(1);
});
