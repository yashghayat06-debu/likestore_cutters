import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { roundINR } from "@/lib/gst";
import { getRazorpayClient, getRazorpayConfig } from "@/lib/razorpay";
import { verifySameOrigin, writeAuditLog } from "@/lib/security";
import { adminRefundSchema } from "@/lib/validators";

interface RefundContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RefundContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id: rawId } = await context.params;
    const id = decodeURIComponent(rawId);
    const body = (await request.json()) as unknown;
    const parsed = adminRefundSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid refund request" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findFirst({
      where: { OR: [{ id }, { orderNumber: id.toUpperCase() }] },
      include: { items: true, payments: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.paymentStatus !== "PAID" && order.paymentStatus !== "PARTIALLY_REFUNDED") {
      return NextResponse.json(
        { error: "Only paid orders can be refunded." },
        { status: 400 }
      );
    }

    const remainingRefundable = roundINR(order.totalAmount - order.refundedAmount);
    if (parsed.data.amount > remainingRefundable) {
      return NextResponse.json(
        {
          error: `Refund amount exceeds remaining refundable balance (₹ ${remainingRefundable.toFixed(2)}).`,
        },
        { status: 400 }
      );
    }

    const capturedTx = order.payments.find(
      (p) => p.status === "CAPTURED" || p.status === "PARTIALLY_REFUNDED"
    );

    let gatewayRefundId = `manual_rfnd_${Date.now()}`;
    let gatewayMode: "razorpay" | "manual" = "manual";

    if (
      order.paymentMethod === "RAZORPAY" &&
      capturedTx?.gatewayPaymentId &&
      !capturedTx.gatewayPaymentId.startsWith("seed_pay_")
    ) {
      const cfg = getRazorpayConfig();
      const client = getRazorpayClient();
      if (!cfg.isConfigured || !client) {
        return NextResponse.json(
          {
            error:
              "Cannot process live Razorpay refund without RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET configured.",
          },
          { status: 503 }
        );
      }

      const refundResp = await client.payments.refund(
        capturedTx.gatewayPaymentId,
        {
          amount: Math.round(parsed.data.amount * 100),
          notes: {
            reason: parsed.data.reason,
            orderNumber: order.orderNumber,
            adminEmail: auth.session.email,
          },
        }
      );
      gatewayRefundId = refundResp.id;
      gatewayMode = "razorpay";
    }

    const newRefundTotal = roundINR(order.refundedAmount + parsed.data.amount);
    const isFullRefund = newRefundTotal >= order.totalAmount;

    const updatedOrder = await prisma.$transaction(async (tx) => {
      if (parsed.data.restockItems && isFullRefund) {
        for (const item of order.items) {
          if (!item.variantId) continue;
          await tx.productVariant.updateMany({
            where: { id: item.variantId },
            data: { stockQty: { increment: item.quantity } },
          });
        }
      }

      if (capturedTx) {
        await tx.paymentTransaction.update({
          where: { id: capturedTx.id },
          data: {
            refundId: gatewayRefundId,
            refundAmount: newRefundTotal,
            refundReason: parsed.data.reason,
            status: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
          },
        });
      }

      return tx.order.update({
        where: { id: order.id },
        data: {
          refundedAmount: newRefundTotal,
          paymentStatus: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
          ...(isFullRefund ? { fulfillmentStatus: "CANCELLED" } : {}),
        },
        include: { items: true, payments: true },
      });
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "PAYMENT_REFUND",
      entityType: "Order",
      entityId: order.id,
      details: {
        orderNumber: order.orderNumber,
        amount: parsed.data.amount,
        reason: parsed.data.reason,
        gatewayMode,
        gatewayRefundId,
        restockItems: parsed.data.restockItems,
      },
      request,
    });

    return NextResponse.json({
      order: updatedOrder,
      refundId: gatewayRefundId,
      gatewayMode,
    });
  } catch (err) {
    console.error("Admin refund error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to process refund",
      },
      { status: 500 }
    );
  }
}
