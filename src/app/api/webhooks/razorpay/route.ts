import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { markRazorpayOrderPaid, OrderServiceError } from "@/lib/order-service";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";

export const runtime = "nodejs";
export const maxDuration = 30;

interface RazorpayWebhookEvent {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        method?: string;
        status?: string;
        error_description?: string;
      };
    };
    refund?: {
      entity?: {
        id?: string;
        payment_id?: string;
        amount?: number;
      };
    };
  };
}

export async function POST(request: Request) {
  try {
    const signature = request.headers.get("x-razorpay-signature") ?? "";
    const rawBody = await request.text();

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid Razorpay webhook signature" },
        { status: 400 }
      );
    }

    const data = JSON.parse(rawBody) as RazorpayWebhookEvent;
    const eventName = data.event ?? "";

    if (eventName === "payment.captured") {
      const entity = data.payload?.payment?.entity;
      if (entity?.id && entity?.order_id) {
        const [draftRow, legacyOrder] = await Promise.all([
          prisma.razorpayCheckoutDraft.findUnique({
            where: { razorpayOrderId: entity.order_id },
          }),
          prisma.order.findUnique({
            where: { razorpayOrderId: entity.order_id },
          }),
        ]);
        const expectedTotal = draftRow?.totalAmount ?? legacyOrder?.totalAmount;
        if (
          expectedTotal !== undefined &&
          entity.currency === "INR" &&
          Number(entity.amount) === Math.round(expectedTotal * 100)
        ) {
          await markRazorpayOrderPaid({
            razorpayOrderId: entity.order_id,
            razorpayPaymentId: entity.id,
            method: entity.method ?? null,
            rawPayload: data,
          });
        }
      }
    } else if (eventName === "payment.failed") {
      const entity = data.payload?.payment?.entity;
      if (entity?.order_id) {
        const failureMsg =
          entity.error_description ?? "Payment failed via webhook";

        await prisma.razorpayCheckoutDraft.updateMany({
          where: {
            razorpayOrderId: entity.order_id,
            status: { not: "COMPLETED" },
          },
          data: {
            status: "FAILED",
            failureReason: failureMsg,
          },
        });

        const order = await prisma.order.findUnique({
          where: { razorpayOrderId: entity.order_id },
        });
        if (order && order.paymentStatus !== "PAID") {
          await prisma.$transaction([
            prisma.order.update({
              where: { id: order.id },
              data: {
                paymentStatus: "FAILED",
                fulfillmentStatus: "CANCELLED",
              },
            }),
            prisma.paymentTransaction.updateMany({
              where: { orderId: order.id, gatewayOrderId: entity.order_id },
              data: {
                status: "FAILED",
                gatewayPaymentId: entity.id ?? undefined,
                failureReason: failureMsg,
                rawPayloadJson: rawBody,
              },
            }),
          ]);
        }
      }
    } else if (eventName === "refund.processed") {
      const refund = data.payload?.refund?.entity;
      if (refund?.payment_id && refund?.amount) {
        const txRecord = await prisma.paymentTransaction.findUnique({
          where: { gatewayPaymentId: refund.payment_id },
          include: { order: true },
        });
        if (txRecord) {
          const refundINR = refund.amount / 100;
          const isFull = refundINR >= txRecord.order.totalAmount;
          await prisma.$transaction([
            prisma.paymentTransaction.update({
              where: { id: txRecord.id },
              data: {
                refundId: refund.id ?? txRecord.refundId,
                refundAmount: refundINR,
                status: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
                rawPayloadJson: rawBody,
              },
            }),
            prisma.order.update({
              where: { id: txRecord.orderId },
              data: {
                refundedAmount: refundINR,
                paymentStatus: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
              },
            }),
          ]);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    if (err instanceof OrderServiceError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Razorpay webhook error:", err);
    return NextResponse.json(
      { error: "Webhook processing error" },
      { status: 500 }
    );
  }
}
