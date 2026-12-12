import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";
import { adminCouponPayloadSchema } from "@/lib/validators";

interface CouponRouteContext {
  params: Promise<{ id: string }>;
}

const toggleCouponSchema = z.object({
  isActive: z.boolean(),
});

export async function PATCH(request: Request, context: CouponRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as unknown;

    const existing = await prisma.coupon.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    const keys =
      typeof body === "object" && body !== null ? Object.keys(body) : [];
    if (keys.length === 1 && keys[0] === "isActive") {
      const toggleParsed = toggleCouponSchema.safeParse(body);
      if (!toggleParsed.success) {
        return NextResponse.json(
          { error: "Invalid active status" },
          { status: 400 }
        );
      }
      const updated = await prisma.coupon.update({
        where: { id },
        data: { isActive: toggleParsed.data.isActive },
      });
      await writeAuditLog({
        actorUserId: auth.session.userId,
        actorEmail: auth.session.email,
        action: "COUPON_TOGGLE",
        entityType: "Coupon",
        entityId: updated.id,
        details: { code: updated.code, isActive: updated.isActive },
        request,
      });
      await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "COUPON_UPDATE",
      entityType: "Coupon",
      entityId: updated.id,
      details: { code: updated.code },
      request,
    });

    return NextResponse.json({ coupon: updated });
    }

    const parsed = adminCouponPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid coupon update payload",
        },
        { status: 400 }
      );
    }

    const duplicate = await prisma.coupon.findFirst({
      where: { code: parsed.data.code, id: { not: id } },
    });
    if (duplicate) {
      return NextResponse.json(
        { error: `Another coupon already uses code "${parsed.data.code}".` },
        { status: 409 }
      );
    }

    const updated = await prisma.coupon.update({
      where: { id },
      data: parsed.data,
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "COUPON_UPDATE",
      entityType: "Coupon",
      entityId: updated.id,
      details: { code: updated.code },
      request,
    });

    return NextResponse.json({ coupon: updated });
  } catch (err) {
    console.error("Admin coupon PATCH error:", err);
    return NextResponse.json(
      { error: "Failed to update coupon" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: CouponRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await prisma.coupon.delete({ where: { id } });
    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "COUPON_DELETE",
      entityType: "Coupon",
      entityId: id,
      request: _request,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin coupon DELETE error:", err);
    return NextResponse.json(
      { error: "Failed to delete coupon" },
      { status: 500 }
    );
  }
}
