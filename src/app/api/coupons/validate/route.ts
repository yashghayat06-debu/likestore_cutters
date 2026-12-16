import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, normalizeIndianPhone } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import { roundINR } from "@/lib/gst";
import { couponValidateSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = couponValidateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          valid: false,
          error: parsed.error.issues[0]?.message ?? "Invalid coupon input",
        },
        { status: 400 }
      );
    }

    const code = parsed.data.code.toUpperCase();
    const coupon = await prisma.coupon.findUnique({
      where: { code },
    });

    if (!coupon || !coupon.isActive) {
      return NextResponse.json(
        {
          valid: false,
          error: `Coupon code "${code}" is invalid or inactive.`,
        },
        { status: 404 }
      );
    }

    if (parsed.data.subtotal < coupon.minOrderValue) {
      return NextResponse.json(
        {
          valid: false,
          error: `Minimum order of ${formatINR(coupon.minOrderValue)} required for code ${code}.`,
        },
        { status: 400 }
      );
    }

    if (coupon.isFirstOrderOnly) {
      const session = await getSession();
      const emailCheck = parsed.data.customerEmail?.toLowerCase();
      const phoneCheck = parsed.data.customerPhone
        ? normalizeIndianPhone(parsed.data.customerPhone)
        : undefined;

      const orFilters: Array<{
        userId?: string;
        customerEmail?: string;
        customerPhone?: string;
      }> = [];

      if (session?.userId) orFilters.push({ userId: session.userId });
      if (emailCheck) orFilters.push({ customerEmail: emailCheck });
      if (phoneCheck) orFilters.push({ customerPhone: phoneCheck });

      if (orFilters.length > 0) {
        const priorOrderCount = await prisma.order.count({
          where: {
            OR: orFilters,
            fulfillmentStatus: { notIn: ["CANCELLED", "PENDING_PAYMENT"] },
            paymentStatus: { not: "FAILED" },
          },
        });

        if (priorOrderCount > 0) {
          return NextResponse.json(
            {
              valid: false,
              error: `Code ${code} is valid on first orders only.`,
            },
            { status: 400 }
          );
        }
      }
    }

    const rawDiscount =
      coupon.discountType === "FLAT"
        ? coupon.value
        : (parsed.data.subtotal * coupon.value) / 100;

    const discountAmount = roundINR(Math.min(rawDiscount, parsed.data.subtotal));

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      value: coupon.value,
      discountAmount,
      isFirstOrderOnly: coupon.isFirstOrderOnly,
      message: `${coupon.code} applied! Saving ${formatINR(discountAmount)} on this order.`,
    });
  } catch {
    return NextResponse.json(
      { valid: false, error: "Unable to validate coupon" },
      { status: 500 }
    );
  }
}
