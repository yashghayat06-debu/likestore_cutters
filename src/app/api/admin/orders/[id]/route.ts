import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { notifyOrderConfirmed } from "@/lib/order-service";
import { writeAuditLog } from "@/lib/security";
import { adminOrderPatchSchema } from "@/lib/validators";

interface OrderRouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: OrderRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const decodedKey = decodeURIComponent(id);

    const body = (await request.json()) as unknown;
    const parsed = adminOrderPatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid order fulfillment data",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findFirst({
      where: {
        OR: [{ id: decodedKey }, { orderNumber: decodedKey.toUpperCase() }],
      },
      include: {
        items: true,
        payments: { orderBy: { createdAt: "desc" }, take: 3 },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const nextPaymentStatus =
      parsed.data.paymentStatus ?? existing.paymentStatus;
    const nextFulfillmentStatus =
      parsed.data.fulfillmentStatus ??
      (nextPaymentStatus === "PAID" &&
      existing.fulfillmentStatus === "PENDING_PAYMENT"
        ? "CONFIRMED"
        : existing.fulfillmentStatus);

    if (
      existing.paymentMethod !== "COD" &&
      nextFulfillmentStatus !== "PENDING_PAYMENT" &&
      nextFulfillmentStatus !== "CANCELLED" &&
      (nextPaymentStatus === "PENDING" || nextPaymentStatus === "FAILED")
    ) {
      return NextResponse.json(
        {
          error:
            "Mark online payment as PAID before confirming, packing, or shipping this order.",
        },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (
        existing.fulfillmentStatus !== "CANCELLED" &&
        nextFulfillmentStatus === "CANCELLED" &&
        existing.paymentStatus !== "REFUNDED"
      ) {
        for (const item of existing.items) {
          if (!item.variantId) continue;
          await tx.productVariant.updateMany({
            where: { id: item.variantId },
            data: { stockQty: { increment: item.quantity } },
          });
        }
      }

      if (nextPaymentStatus === "PAID" && existing.paymentStatus !== "PAID") {
        const latestTx = existing.payments[0];
        if (latestTx && latestTx.status !== "CAPTURED") {
          await tx.paymentTransaction.update({
            where: { id: latestTx.id },
            data: { status: "CAPTURED" },
          });
        }
      }

      return tx.order.update({
        where: { id: existing.id },
        data: {
          fulfillmentStatus: nextFulfillmentStatus,
          paymentStatus: nextPaymentStatus,
          courierName:
            parsed.data.courierName !== undefined
              ? parsed.data.courierName
              : existing.courierName,
          awbNumber:
            parsed.data.awbNumber !== undefined
              ? parsed.data.awbNumber
              : existing.awbNumber,
        },
        include: {
          items: true,
          payments: {
            orderBy: { createdAt: "desc" },
            take: 3,
            select: {
              id: true,
              provider: true,
              gatewayOrderId: true,
              gatewayPaymentId: true,
              status: true,
              method: true,
            },
          },
        },
      });
    });

    if (
      (updated.fulfillmentStatus === "CONFIRMED" &&
        existing.fulfillmentStatus === "PENDING_PAYMENT") ||
      (updated.paymentStatus === "PAID" &&
        existing.paymentStatus !== "PAID" &&
        updated.fulfillmentStatus !== "CANCELLED")
    ) {
      await notifyOrderConfirmed(updated);
    }

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "ORDER_STATUS_UPDATE",
      entityType: "Order",
      entityId: updated.id,
      details: {
        orderNumber: updated.orderNumber,
        fulfillmentStatus: updated.fulfillmentStatus,
        paymentStatus: updated.paymentStatus,
        courierName: updated.courierName,
        awbNumber: updated.awbNumber,
      },
      request,
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("Admin order PATCH error:", err);
    return NextResponse.json(
      { error: "Failed to update order fulfillment details" },
      { status: 500 }
    );
  }
}
