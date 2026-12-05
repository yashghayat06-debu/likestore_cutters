import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { computeRazorpaySignature, getRazorpayConfig } from "@/lib/razorpay";

const demoCompleteSchema = z.object({
  razorpay_order_id: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const config = getRazorpayConfig();
    if (!config.isDemoMode) {
      return NextResponse.json(
        { error: "Demo completion disabled when live Razorpay keys are active" },
        { status: 403 }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = demoCompleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Missing razorpay_order_id" },
        { status: 400 }
      );
    }

    const paymentId = `pay_demo_${Date.now()}_${crypto
      .randomBytes(3)
      .toString("hex")}`;
    const signature = computeRazorpaySignature(
      parsed.data.razorpay_order_id,
      paymentId,
      config.keySecret
    );

    return NextResponse.json({
      razorpay_order_id: parsed.data.razorpay_order_id,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    });
  } catch {
    return NextResponse.json(
      { error: "Demo payment completion failed" },
      { status: 500 }
    );
  }
}
