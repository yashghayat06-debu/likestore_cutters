import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";
import { adminProductPayloadSchema } from "@/lib/validators";

interface ProductRouteContext {
  params: Promise<{ id: string }>;
}

const toggleSoldOutSchema = z.object({
  action: z.literal("toggle_sold_out"),
});

class ProductAdminError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function PATCH(request: Request, context: ProductRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as unknown;

    // 1. Handle one-click "Mark Sold Out" toggle
    const toggleCheck = toggleSoldOutSchema.safeParse(body);
    if (toggleCheck.success) {
      const existing = await prisma.product.findUnique({
        where: { id },
        include: { variants: true },
      });
      if (!existing) {
        return NextResponse.json(
          { error: "Product not found" },
          { status: 404 }
        );
      }

      const hasStock = existing.variants.some((v) => v.stockQty > 0);
      const nextQty = hasStock ? 0 : 10;

      await prisma.productVariant.updateMany({
        where: { productId: id },
        data: { stockQty: nextQty },
      });

      const updated = await prisma.product.findUnique({
        where: { id },
        include: {
          brand: { select: { id: true, name: true, slug: true } },
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
              parent: { select: { name: true } },
            },
          },
          variants: { orderBy: { price: "asc" } },
        },
      });

      if (!updated) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
      }

      await writeAuditLog({
        actorUserId: auth.session.userId,
        actorEmail: auth.session.email,
        action: "PRODUCT_STOCK_TOGGLE",
        entityType: "Product",
        entityId: updated.id,
        details: { title: updated.title, nextQty },
        request,
      });

      return NextResponse.json({ product: updated });
    }

    // 2. Handle full product + nested variants update
    const parsed = adminProductPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid product update data",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const skuSet = new Set<string>();
    for (const v of data.variants) {
      if (skuSet.has(v.sku)) {
        return NextResponse.json(
          { error: `Duplicate SKU "${v.sku}" in variant rows.` },
          { status: 400 }
        );
      }
      skuSet.add(v.sku);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({
        where: { id },
        include: { variants: true },
      });
      if (!existing) {
        throw new ProductAdminError(404, "Product not found");
      }

      const conflictingSlug = await tx.product.findFirst({
        where: { slug: data.slug, id: { not: id } },
      });
      if (conflictingSlug) {
        throw new ProductAdminError(
          409,
          `Another product already uses slug "${data.slug}".`
        );
      }

      const conflictingSkus = await tx.productVariant.findMany({
        where: {
          sku: { in: Array.from(skuSet) },
          productId: { not: id },
        },
        select: { sku: true },
      });
      if (conflictingSkus.length > 0) {
        throw new ProductAdminError(
          409,
          `SKU "${conflictingSkus[0].sku}" belongs to another product.`
        );
      }

      const incomingIds = new Set(
        data.variants.map((v) => v.id).filter((vid): vid is string => Boolean(vid))
      );
      const removedVariants = existing.variants.filter(
        (v) => !incomingIds.has(v.id)
      );

      for (const removed of removedVariants) {
        await tx.productVariant.delete({ where: { id: removed.id } });
      }

      const existingIds = new Set(existing.variants.map((v) => v.id));

      for (const variantInput of data.variants) {
        if (variantInput.id && existingIds.has(variantInput.id)) {
          await tx.productVariant.update({
            where: { id: variantInput.id },
            data: {
              sku: variantInput.sku,
              optionName: variantInput.optionName,
              optionValue: variantInput.optionValue,
              price: variantInput.price,
              mrp: variantInput.mrp,
              stockQty: variantInput.stockQty,
            },
          });
        } else {
          await tx.productVariant.create({
            data: {
              productId: id,
              sku: variantInput.sku,
              optionName: variantInput.optionName,
              optionValue: variantInput.optionValue,
              price: variantInput.price,
              mrp: variantInput.mrp,
              stockQty: variantInput.stockQty,
            },
          });
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          title: data.title,
          slug: data.slug,
          skuPrefix: data.skuPrefix,
          description: data.description,
          vendorTag: data.vendorTag,
          hsnCode: data.hsnCode,
          gstRate: data.gstRate,
          brandId: data.brandId,
          categoryId: data.categoryId,
          specsJson: JSON.stringify(data.specs),
          imagesJson: JSON.stringify(data.images),
          documentsJson: JSON.stringify(data.documents),
          isNewArrival: data.isNewArrival,
          isFeatured: data.isFeatured,
        },
        include: {
          brand: { select: { id: true, name: true, slug: true } },
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
              parent: { select: { name: true } },
            },
          },
          variants: { orderBy: { price: "asc" } },
        },
      });
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "PRODUCT_UPDATE",
      entityType: "Product",
      entityId: updated.id,
      details: { title: updated.title, slug: updated.slug },
      request,
    });

    return NextResponse.json({ product: updated });
  } catch (err) {
    if (err instanceof ProductAdminError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin product PATCH error:", err);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: ProductRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;

    await prisma.product.delete({ where: { id } });
    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "PRODUCT_DELETE",
      entityType: "Product",
      entityId: id,
      request: _request,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin product DELETE error:", err);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
