import { NextResponse } from "next/server";
import { ciContains, prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const paymentStatus = searchParams.get("paymentStatus")?.trim();
    const fulfillmentStatus = searchParams.get("fulfillmentStatus")?.trim();
    const q = searchParams.get("q")?.trim();

    const orders = await prisma.order.findMany({
      where: {
        ...(paymentStatus && paymentStatus !== "ALL"
          ? {
              paymentStatus: paymentStatus as
                | "PENDING"
                | "PAID"
                | "FAILED"
                | "REFUNDED"
                | "PARTIALLY_REFUNDED",
            }
          : {}),
        ...(fulfillmentStatus && fulfillmentStatus !== "ALL"
          ? {
              fulfillmentStatus: fulfillmentStatus as
                | "PENDING_PAYMENT"
                | "CONFIRMED"
                | "PACKED"
                | "SHIPPED"
                | "DELIVERED"
                | "CANCELLED",
            }
          : {}),
        ...(q
          ? {
              OR: [
                { orderNumber: ciContains(q) },
                { customerName: ciContains(q) },
                { customerEmail: ciContains(q) },
                { customerPhone: ciContains(q) },
                { awbNumber: ciContains(q) },
                { gstin: ciContains(q) },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
      },
    });

    return NextResponse.json({ orders });
  } catch (err) {
    console.error("Admin orders GET error:", err);
    return NextResponse.json(
      { error: "Failed to load admin orders" },
      { status: 500 }
    );
  }
}
