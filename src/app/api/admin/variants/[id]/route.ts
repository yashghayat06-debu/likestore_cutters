import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";
import { adminVariantPatchSchema } from "@/lib/validators";

interface VariantRouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: VariantRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as unknown;
    const parsed = adminVariantPatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid variant update data",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.productVariant.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Product variant not found" },
        { status: 404 }
      );
    }

    const nextPrice = parsed.data.price ?? existing.price;
    const nextMrp = parsed.data.mrp ?? existing.mrp;
    if (nextMrp < nextPrice) {
      return NextResponse.json(
        { error: "MRP must be greater than or equal to Selling Price." },
        { status: 400 }
      );
    }

    const updated = await prisma.productVariant.update({
      where: { id },
      data: {
        stockQty:
          parsed.data.stockQty !== undefined
            ? parsed.data.stockQty
            : existing.stockQty,
        price: nextPrice,
        mrp: nextMrp,
      },
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "VARIANT_UPDATE",
      entityType: "ProductVariant",
      entityId: updated.id,
      details: { sku: updated.sku, stockQty: updated.stockQty, price: updated.price },
      request,
    });

    return NextResponse.json({ variant: updated });
  } catch (err) {
    console.error("Admin variant patch error:", err);
    return NextResponse.json(
      { error: "Failed to update variant" },
      { status: 500 }
    );
  }
}
