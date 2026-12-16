import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  clearUserDbCart,
  generateNextOrderNumber,
  notifyOrderConfirmed,
  notifyOrderPaymentPending,
  OrderServiceError,
  validateAndBuildOrderDraft,
} from "@/lib/order-service";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/security";
import { getSiteContentConfig } from "@/lib/store-settings";
import { checkoutPayloadSchema, razorpayPaymentRefSchema } from "@/lib/validators";

const directOrderSchema = checkoutPayloadSchema.extend({
  claimGstCredit: z.boolean().optional(),
});

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const rl = checkRateLimit(`orders:create:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many checkout attempts. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = directOrderSchema.safeParse(body);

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
    if (payload.paymentMethod === "RAZORPAY") {
      return NextResponse.json(
        {
          error:
            "Online payments must be initialized and verified through Razorpay Checkout.",
        },
        { status: 400 }
      );
    }

    const isRazorpayLink = payload.paymentMethod === "RAZORPAY_LINK";
    let cleanPaymentRef: string | null = null;
    if (isRazorpayLink) {
      const refParsed = razorpayPaymentRefSchema.safeParse(
        payload.paymentReference ?? ""
      );
      if (!refParsed.success) {
        return NextResponse.json(
          {
            error:
              "Please complete payment on Razorpay.me first and enter your Razorpay Payment ID (e.g. pay_...) or 12-digit UPI UTR reference.",
          },
          { status: 400 }
        );
      }
      cleanPaymentRef = refParsed.data;
    }

    const [session, siteContent] = await Promise.all([
      getSession(),
      getSiteContentConfig(),
    ]);
    const draft = await validateAndBuildOrderDraft({
      ...payload,
      sessionUserId: session?.userId ?? null,
    });

    const paymentLinkUrl = siteContent.razorpayPaymentLink;

    const createdOrder = await prisma.$transaction(async (tx) => {
      for (const line of draft.lineSnapshots) {
        const decResult = await tx.productVariant.updateMany({
          where: { id: line.variantId, stockQty: { gte: line.quantity } },
          data: { stockQty: { decrement: line.quantity } },
        });
        if (decResult.count !== 1) {
          throw new OrderServiceError(
            409,
            `Stock changed while processing ${line.skuSnapshot}. Please review cart quantities.`
          );
        }
      }

      const nextOrderNumber = await generateNextOrderNumber(tx);

      const order = await tx.order.create({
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
          paymentMethod: payload.paymentMethod,
          paymentStatus: "PENDING",
          fulfillmentStatus: isRazorpayLink ? "PENDING_PAYMENT" : "CONFIRMED",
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
            create: isRazorpayLink
              ? {
                  provider: "RAZORPAY_LINK",
                  gatewayOrderId: paymentLinkUrl,
                  gatewayPaymentId: cleanPaymentRef,
                  method: "razorpay_me",
                  amount: draft.gstSummary.grandTotal,
                  currency: "INR",
                  status: "AUTHORIZED",
                  rawPayloadJson: JSON.stringify({
                    paymentLink: paymentLinkUrl,
                    paymentReference: cleanPaymentRef,
                    source: "razorpay_me_portal",
                  }),
                }
              : {
                  provider: "COD",
                  method: "cod",
                  amount: draft.gstSummary.grandTotal,
                  currency: "INR",
                  status: "CREATED",
                },
          },
        },
        include: { items: true },
      });

      return order;
    });

    await clearUserDbCart(session?.userId);
    if (isRazorpayLink && cleanPaymentRef) {
      await notifyOrderPaymentPending({
        ...createdOrder,
        paymentReference: cleanPaymentRef,
      });
    } else {
      await notifyOrderConfirmed(createdOrder);
    }

    return NextResponse.json({ order: createdOrder }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderServiceError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error:
            "This Razorpay / UPI payment reference is already attached to another order.",
        },
        { status: 409 }
      );
    }
    console.error("Order creation error:", err);
    return NextResponse.json(
      { error: "Unable to place order. Please verify your cart and details." },
      { status: 500 }
    );
  }
}
