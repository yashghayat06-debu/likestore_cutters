import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  generateNextOrderNumber,
  OrderServiceError,
  validateAndBuildOrderDraft,
} from "@/lib/order-service";
import { getRazorpayClient, getRazorpayConfig } from "@/lib/razorpay";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/security";
import { checkoutPayloadSchema } from "@/lib/validators";

const createGatewayOrderSchema = checkoutPayloadSchema.extend({
  claimGstCredit: z.boolean().optional(),
});

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const rl = checkRateLimit(`razorpay:create:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many payment initializations. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const config = getRazorpayConfig();
    const client = getRazorpayClient();

    if (!config.isConfigured || !client) {
      return NextResponse.json(
        {
          configured: false,
          mode: "unconfigured",
          error:
            "Razorpay online payment gateway is not configured yet. Supply valid RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET credentials in environment variables, or select Cash on Delivery.",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = createGatewayOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid checkout payload",
        },
        { status: 400 }
      );
    }

    const session = await getSession();
    const draft = await validateAndBuildOrderDraft({
      ...parsed.data,
      sessionUserId: session?.userId ?? null,
    });

    const amountPaise = Math.round(draft.gstSummary.grandTotal * 100);
    if (amountPaise < 100) {
      return NextResponse.json(
        { error: "Minimum payable online amount is ₹ 1.00." },
        { status: 400 }
      );
    }

    // Allocate sequential order number, initialize gateway order outside SQLite write lock, then persist
    const nextOrderNumber = await generateNextOrderNumber(prisma);

    let rzpOrder: { id: string; amount: string | number; currency: string };
    try {
      rzpOrder = await client.orders.create({
        amount: amountPaise,
        currency: "INR",
        receipt: nextOrderNumber.replace("#", ""),
        notes: {
          orderNumber: nextOrderNumber,
          customerEmail: draft.customerEmail,
        },
      });
    } catch (gatewayErr) {
      const msg =
        gatewayErr &&
        typeof gatewayErr === "object" &&
        "error" in gatewayErr &&
        gatewayErr.error &&
        typeof gatewayErr.error === "object" &&
        "description" in gatewayErr.error
          ? String(gatewayErr.error.description)
          : "Razorpay rejected API authentication. Verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.";
      console.error("Razorpay SDK orders.create error:", gatewayErr);
      return NextResponse.json(
        { configured: false, error: msg },
        { status: 502 }
      );
    }

    const createdOrder = await prisma.order.create({
      data: {
        orderNumber: nextOrderNumber,
        userId: session?.userId ?? null,
        customerName: draft.customerName,
        customerEmail: draft.customerEmail,
        customerPhone: draft.customerPhone,
        shippingAddressJson: draft.shippingAddressJson,
        companyName: draft.companyName,
        gstin: draft.gstin,
        subtotal: draft.gstSummary.subtotal,
        discountAmount: draft.gstSummary.discountAmount,
        shippingFee: draft.gstSummary.shippingFee,
        cgstAmount: draft.gstSummary.cgstAmount,
        sgstAmount: draft.gstSummary.sgstAmount,
        igstAmount: draft.gstSummary.igstAmount,
        totalAmount: draft.gstSummary.grandTotal,
        paymentMethod: "RAZORPAY",
        paymentStatus: "PENDING",
        fulfillmentStatus: "CONFIRMED",
        razorpayOrderId: rzpOrder.id,
        couponCode: draft.couponCode,
        items: {
          create: draft.lineSnapshots.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            titleSnapshot: item.titleSnapshot,
            variantSnapshot: item.variantSnapshot,
            skuSnapshot: item.skuSnapshot,
            hsnSnapshot: item.hsnSnapshot,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
          })),
        },
        payments: {
          create: {
            provider: "RAZORPAY",
            gatewayOrderId: rzpOrder.id,
            amount: draft.gstSummary.grandTotal,
            currency: "INR",
            status: "CREATED",
          },
        },
      },
    });

    return NextResponse.json({
      configured: true,
      mode: config.mode,
      keyId: config.keyId,
      orderNumber: createdOrder.orderNumber,
      razorpayOrderId: rzpOrder.id,
      amountPaise: Number(rzpOrder.amount),
      currency: rzpOrder.currency,
    });
  } catch (err) {
    if (err instanceof OrderServiceError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Razorpay order creation error:", err);
    return NextResponse.json(
      { error: "Unable to initialize Razorpay payment order" },
      { status: 500 }
    );
  }
}
