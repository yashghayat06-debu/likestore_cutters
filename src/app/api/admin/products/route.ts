import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";
import { adminProductPayloadSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() ?? "";

    const [products, brands, categories] = await Promise.all([
      prisma.product.findMany({
        where: q
          ? {
              OR: [
                { title: { contains: q } },
                { skuPrefix: { contains: q } },
                { vendorTag: { contains: q } },
                { hsnCode: { contains: q } },
                { brand: { name: { contains: q } } },
                { category: { name: { contains: q } } },
                {
                  variants: {
                    some: {
                      OR: [
                        { sku: { contains: q } },
                        { optionValue: { contains: q } },
                      ],
                    },
                  },
                },
              ],
            }
          : undefined,
        orderBy: [{ createdAt: "desc" }],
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
          variants: {
            orderBy: { price: "asc" },
          },
        },
      }),
      prisma.brand.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true },
      }),
      prisma.category.findMany({
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          parentId: true,
          parent: { select: { name: true } },
        },
      }),
    ]);

    return NextResponse.json({ products, brands, categories });
  } catch (err) {
    console.error("Admin products GET error:", err);
    return NextResponse.json(
      { error: "Failed to load admin product catalog" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as unknown;
    const parsed = adminProductPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid product payload",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const skuSet = new Set<string>();
    for (const v of data.variants) {
      if (skuSet.has(v.sku)) {
        return NextResponse.json(
          { error: `Duplicate SKU "${v.sku}" inside variant rows.` },
          { status: 400 }
        );
      }
      skuSet.add(v.sku);
    }

    const [existingSlug, existingSkus, brand, category] = await Promise.all([
      prisma.product.findUnique({ where: { slug: data.slug } }),
      prisma.productVariant.findMany({
        where: { sku: { in: Array.from(skuSet) } },
        select: { sku: true },
      }),
      prisma.brand.findUnique({ where: { id: data.brandId } }),
      prisma.category.findUnique({ where: { id: data.categoryId } }),
    ]);

    if (existingSlug) {
      return NextResponse.json(
        { error: `A product with slug "${data.slug}" already exists.` },
        { status: 409 }
      );
    }

    if (existingSkus.length > 0) {
      return NextResponse.json(
        {
          error: `Variant SKU "${existingSkus[0].sku}" already exists in another product.`,
        },
        { status: 409 }
      );
    }

    if (!brand || !category) {
      return NextResponse.json(
        { error: "Selected Brand or Category does not exist." },
        { status: 400 }
      );
    }

    const created = await prisma.product.create({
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
        variants: {
          create: data.variants.map((v) => ({
            sku: v.sku,
            optionName: v.optionName,
            optionValue: v.optionValue,
            price: v.price,
            mrp: v.mrp,
            stockQty: v.stockQty,
          })),
        },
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

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "PRODUCT_CREATE",
      entityType: "Product",
      entityId: created.id,
      details: { title: created.title, slug: created.slug, variants: created.variants.length },
      request,
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    console.error("Admin product POST error:", err);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
