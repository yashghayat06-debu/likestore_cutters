import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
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
    });

    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updated = await prisma.order.update({
      where: { id: existing.id },
      data: {
        fulfillmentStatus:
          parsed.data.fulfillmentStatus ?? existing.fulfillmentStatus,
        paymentStatus: parsed.data.paymentStatus ?? existing.paymentStatus,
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
      },
    });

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
