import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession, normalizeIndianPhone } from "@/lib/auth";
import { calculateOrderGstSummary, roundINR } from "@/lib/gst";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import {
  checkoutPayloadSchema,
  razorpayVerifySchema,
} from "@/lib/validators";

const orderCreateSchema = checkoutPayloadSchema.extend({
  claimGstCredit: z.boolean().optional(),
  razorpayPayment: razorpayVerifySchema.optional(),
});

class OrderApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = orderCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid checkout form payload",
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    if (payload.claimGstCredit && !payload.gstin) {
      return NextResponse.json(
        {
          error:
            "Enter a valid 15-character Indian GSTIN to claim GST Input Credit.",
        },
        { status: 400 }
      );
    }

    if (payload.paymentMethod === "RAZORPAY") {
      if (!payload.razorpayPayment) {
        return NextResponse.json(
          { error: "Razorpay payment confirmation is required." },
          { status: 400 }
        );
      }
      const verified = verifyRazorpaySignature(
        payload.razorpayPayment.razorpay_order_id,
        payload.razorpayPayment.razorpay_payment_id,
        payload.razorpayPayment.razorpay_signature
      );
      if (!verified) {
        return NextResponse.json(
          { error: "Razorpay HMAC signature verification failed." },
          { status: 400 }
        );
      }
    }

    const session = await getSession();
    const customerEmail = payload.customerEmail.toLowerCase();
    const customerPhone = normalizeIndianPhone(payload.customerPhone);
    const shippingPhone = normalizeIndianPhone(payload.shippingAddress.phone);

    const createdOrder = await prisma.$transaction(async (tx) => {
      // 1. Re-verify variant existence, pricing, and stock atomically
      const variantIds = Array.from(
        new Set(payload.items.map((item) => item.variantId))
      );
      const variants = await tx.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: {
          product: {
            select: {
              id: true,
              title: true,
              hsnCode: true,
              gstRate: true,
            },
          },
        },
      });

      const variantMap = new Map(variants.map((v) => [v.id, v]));

      // Consolidate quantities if duplicate variantId rows sent
      const consolidatedItems = new Map<string, number>();
      for (const reqItem of payload.items) {
        consolidatedItems.set(
          reqItem.variantId,
          (consolidatedItems.get(reqItem.variantId) ?? 0) + reqItem.quantity
        );
      }

      const lineSnapshots: Array<{
        productId: string;
        variantId: string;
        titleSnapshot: string;
        variantSnapshot: string;
        skuSnapshot: string;
        hsnSnapshot: string;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
        gstRate: number;
      }> = [];

      for (const [variantId, quantity] of consolidatedItems.entries()) {
        const variant = variantMap.get(variantId);
        if (!variant) {
          throw new OrderApiError(
            404,
            `Requested tool variant (${variantId}) no longer exists.`
          );
        }
        if (variant.stockQty < quantity) {
          throw new OrderApiError(
            409,
            `Insufficient stock for ${variant.product.title} (${variant.optionValue} / ${variant.sku}). Available: ${variant.stockQty}.`
          );
        }

        const decResult = await tx.productVariant.updateMany({
          where: { id: variant.id, stockQty: { gte: quantity } },
          data: { stockQty: { decrement: quantity } },
        });
        if (decResult.count !== 1) {
          throw new OrderApiError(
            409,
            `Stock changed while processing ${variant.sku}. Please review cart quantities.`
          );
        }

        const lineTotal = roundINR(variant.price * quantity);
        lineSnapshots.push({
          productId: variant.product.id,
          variantId: variant.id,
          titleSnapshot: variant.product.title,
          variantSnapshot: variant.optionValue,
          skuSnapshot: variant.sku,
          hsnSnapshot: variant.product.hsnCode,
          unitPrice: variant.price,
          quantity,
          lineTotal,
          gstRate: variant.product.gstRate,
        });
      }

      const rawSubtotal = roundINR(
        lineSnapshots.reduce((sum, item) => sum + item.lineTotal, 0)
      );

      // 2. Validate & apply optional coupon server-side
      let discountAmount = 0;
      let appliedCouponCode: string | null = null;
      if (payload.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: payload.couponCode.toUpperCase() },
        });
        if (!coupon || !coupon.isActive) {
          throw new OrderApiError(
            400,
            `Coupon code ${payload.couponCode} is invalid or inactive.`
          );
        }
        if (rawSubtotal < coupon.minOrderValue) {
          throw new OrderApiError(
            400,
            `Coupon ${coupon.code} requires minimum subtotal of ₹ ${coupon.minOrderValue}.`
          );
        }
        if (coupon.isFirstOrderOnly) {
          const priorOrders = await tx.order.count({
            where: {
              OR: [
                ...(session?.userId ? [{ userId: session.userId }] : []),
                { customerEmail },
                { customerPhone },
              ],
              fulfillmentStatus: { not: "CANCELLED" },
            },
          });
          if (priorOrders > 0) {
            throw new OrderApiError(
              400,
              `Coupon ${coupon.code} is valid on first orders only.`
            );
          }
        }
        const computedDiscount =
          coupon.discountType === "FLAT"
            ? coupon.value
            : (rawSubtotal * coupon.value) / 100;
        discountAmount = roundINR(Math.min(computedDiscount, rawSubtotal));
        appliedCouponCode = coupon.code;
      }

      // 3. Authoritative GST & Tiered Shipping Calculation
      const gstSummary = calculateOrderGstSummary({
        items: lineSnapshots.map((l) => ({
          unitPrice: l.unitPrice,
          quantity: l.quantity,
          gstRate: l.gstRate,
        })),
        discountAmount,
        shippingState: payload.shippingAddress.state,
      });

      // 4. Generate sequential order number (#HMR1001, #HMR1002, #HMR1003...)
      const existingOrders = await tx.order.findMany({
        select: { orderNumber: true },
      });
      let maxNum = 1000;
      for (const row of existingOrders) {
        const match = /^#?HMR([0-9]+)$/i.exec(row.orderNumber);
        if (match) {
          const parsedNum = Number.parseInt(match[1], 10);
          if (parsedNum > maxNum) maxNum = parsedNum;
        }
      }
      const nextOrderNumber = `#HMR${maxNum + 1}`;

      // 5. Create Order & immutable OrderItem snapshots
      const order = await tx.order.create({
        data: {
          orderNumber: nextOrderNumber,
          userId: session?.userId ?? null,
          customerName: payload.customerName,
          customerEmail,
          customerPhone,
          shippingAddressJson: JSON.stringify({
            ...payload.shippingAddress,
            phone: shippingPhone,
          }),
          companyName: payload.companyName || null,
          gstin: payload.gstin ?? null,
          subtotal: gstSummary.subtotal,
          discountAmount: gstSummary.discountAmount,
          shippingFee: gstSummary.shippingFee,
          cgstAmount: gstSummary.cgstAmount,
          sgstAmount: gstSummary.sgstAmount,
          igstAmount: gstSummary.igstAmount,
          totalAmount: gstSummary.grandTotal,
          paymentMethod: payload.paymentMethod,
          paymentStatus:
            payload.paymentMethod === "RAZORPAY" ? "PAID" : "PENDING",
          fulfillmentStatus: "CONFIRMED",
          couponCode: appliedCouponCode,
          items: {
            create: lineSnapshots.map((item) => ({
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
        },
        include: {
          items: true,
        },
      });

      return order;
    });

    return NextResponse.json({ order: createdOrder }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Order creation error:", err);
    return NextResponse.json(
      { error: "Unable to place order. Please verify your cart and details." },
      { status: 500 }
    );
  }
}
