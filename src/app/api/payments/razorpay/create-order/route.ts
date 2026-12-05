import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getRazorpayConfig } from "@/lib/razorpay";
import { roundINR } from "@/lib/gst";
import { razorpayCreateOrderSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = razorpayCreateOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid payment amount" },
        { status: 400 }
      );
    }

    const amountPaise = Math.round(roundINR(parsed.data.amount) * 100);
    const receipt = parsed.data.receipt ?? `rcpt_${Date.now()}`;
    const config = getRazorpayConfig();

    if (!config.isDemoMode) {
      const authHeader = Buffer.from(
        `${config.keyId}:${config.keySecret}`
      ).toString("base64");

      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt,
        }),
      });

      if (!rzpRes.ok) {
        return NextResponse.json(
          { error: "Razorpay gateway order creation failed" },
          { status: 502 }
        );
      }

      const rzpData = (await rzpRes.json()) as { id: string; amount: number };
      return NextResponse.json({
        mode: "live",
        keyId: config.keyId,
        razorpayOrderId: rzpData.id,
        amountPaise: rzpData.amount,
        currency: "INR",
      });
    }

    const demoOrderId = `order_demo_${Date.now()}_${crypto
      .randomBytes(3)
      .toString("hex")}`;

    return NextResponse.json({
      mode: "demo",
      keyId: config.keyId,
      razorpayOrderId: demoOrderId,
      amountPaise,
      currency: "INR",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to initialize Razorpay order" },
      { status: 500 }
    );
  }
}
