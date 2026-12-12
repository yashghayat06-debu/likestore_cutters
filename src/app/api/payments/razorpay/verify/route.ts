import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { markRazorpayOrderPaid, OrderServiceError } from "@/lib/order-service";
import {
  getRazorpayClient,
  getRazorpayConfig,
  verifyRazorpaySignature,
} from "@/lib/razorpay";
import { verifySameOrigin } from "@/lib/security";
import { razorpayVerifySchema } from "@/lib/validators";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  try {
    const config = getRazorpayConfig();
    const client = getRazorpayClient();
    if (!config.isConfigured || !client) {
      return NextResponse.json(
        {
          verified: false,
          error: "Razorpay gateway credentials are not configured.",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = razorpayVerifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { verified: false, error: "Invalid Razorpay verification payload" },
        { status: 400 }
      );
    }

    const isValid = verifyRazorpaySignature(
      parsed.data.razorpay_order_id,
      parsed.data.razorpay_payment_id,
      parsed.data.razorpay_signature
    );

    if (!isValid) {
      return NextResponse.json(
        { verified: false, error: "Invalid HMAC-SHA256 payment signature" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { razorpayOrderId: parsed.data.razorpay_order_id },
    });
    if (!order) {
      return NextResponse.json(
        { verified: false, error: "Order not found for Razorpay order ID" },
        { status: 404 }
      );
    }

    // Double-check payment status and amount directly with Razorpay server API
    const payment = await client.payments.fetch(parsed.data.razorpay_payment_id);
    const expectedPaise = Math.round(order.totalAmount * 100);
    if (
      payment.order_id !== parsed.data.razorpay_order_id ||
      Number(payment.amount) !== expectedPaise ||
      payment.currency !== "INR" ||
      (payment.status !== "captured" && payment.status !== "authorized")
    ) {
      return NextResponse.json(
        {
          verified: false,
          error: `Gateway payment status (${payment.status}) or amount mismatch.`,
        },
        { status: 400 }
      );
    }

    const finalized = await markRazorpayOrderPaid({
      razorpayOrderId: parsed.data.razorpay_order_id,
      razorpayPaymentId: parsed.data.razorpay_payment_id,
      razorpaySignature: parsed.data.razorpay_signature,
      method: payment.method ?? null,
      rawPayload: payment,
    });

    return NextResponse.json({
      verified: true,
      orderNumber: finalized.order.orderNumber,
      razorpay_order_id: parsed.data.razorpay_order_id,
      razorpay_payment_id: parsed.data.razorpay_payment_id,
    });
  } catch (err) {
    if (err instanceof OrderServiceError) {
      return NextResponse.json(
        { verified: false, error: err.message },
        { status: err.status }
      );
    }
    console.error("Razorpay verification error:", err);
    return NextResponse.json(
      { verified: false, error: "Payment verification error" },
      { status: 500 }
    );
  }
}
