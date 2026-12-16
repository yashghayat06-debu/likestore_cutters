import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifySameOrigin } from "@/lib/security";

const failedSchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().optional(),
  reason: z.string().trim().max(300).optional(),
});

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  try {
    const body = (await request.json()) as unknown;
    const parsed = failedSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const reason = parsed.data.reason ?? "Payment cancelled or declined";

    await prisma.razorpayCheckoutDraft.updateMany({
      where: {
        razorpayOrderId: parsed.data.razorpay_order_id,
        status: { not: "COMPLETED" },
      },
      data: {
        status: "FAILED",
        failureReason: reason,
      },
    });

    const order = await prisma.order.findUnique({
      where: { razorpayOrderId: parsed.data.razorpay_order_id },
    });
    if (!order || order.paymentStatus === "PAID") {
      return NextResponse.json({ ok: true });
    }

    await prisma.$transaction([
      prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "FAILED",
          fulfillmentStatus: "CANCELLED",
        },
      }),
      prisma.paymentTransaction.updateMany({
        where: { orderId: order.id, gatewayOrderId: parsed.data.razorpay_order_id },
        data: {
          status: "FAILED",
          gatewayPaymentId: parsed.data.razorpay_payment_id ?? undefined,
          failureReason: reason,
        },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to record payment failure" },
      { status: 500 }
    );
  }
}
