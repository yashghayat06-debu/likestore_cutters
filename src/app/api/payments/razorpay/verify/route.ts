import { NextResponse } from "next/server";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { razorpayVerifySchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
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

    return NextResponse.json({
      verified: true,
      razorpay_order_id: parsed.data.razorpay_order_id,
      razorpay_payment_id: parsed.data.razorpay_payment_id,
    });
  } catch {
    return NextResponse.json(
      { verified: false, error: "Verification error" },
      { status: 500 }
    );
  }
}
