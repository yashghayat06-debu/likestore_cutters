import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";
import { adminCouponPayloadSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { code: "asc" },
    });
    return NextResponse.json({ coupons });
  } catch (err) {
    console.error("Admin coupons GET error:", err);
    return NextResponse.json(
      { error: "Failed to load coupons" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as unknown;
    const parsed = adminCouponPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid coupon details",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.coupon.findUnique({
      where: { code: parsed.data.code },
    });
    if (existing) {
      return NextResponse.json(
        { error: `Coupon code "${parsed.data.code}" already exists.` },
        { status: 409 }
      );
    }

    const coupon = await prisma.coupon.create({
      data: parsed.data,
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "COUPON_CREATE",
      entityType: "Coupon",
      entityId: coupon.id,
      details: { code: coupon.code, value: coupon.value, discountType: coupon.discountType },
      request,
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err) {
    console.error("Admin coupons POST error:", err);
    return NextResponse.json(
      { error: "Failed to create coupon" },
      { status: 500 }
    );
  }
}
