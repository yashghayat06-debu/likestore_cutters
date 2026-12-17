import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { slugifyText } from "@/lib/csv";
import { productDocumentSchema } from "@/lib/validators";

const mediaImportItemSchema = z
  .object({
    title: z.string().trim().min(3, "Product title must be at least 3 characters"),
    slug: z.string().trim().min(2).optional(),
    skuPrefix: z
      .string()
      .trim()
      .min(2, "SKU prefix is required")
      .transform((v) => v.toUpperCase()),
    sku: z
      .string()
      .trim()
      .min(2, "SKU is required")
      .max(64)
      .transform((v) => v.toUpperCase()),
    optionName: z.string().trim().min(1).max(60).default("Size / Grade"),
    optionValue: z.string().trim().min(1).max(80).default("Standard"),
    price: z.coerce.number().positive("Price must be greater than 0"),
    mrp: z.coerce.number().positive("MRP must be greater than 0"),
    stockQty: z.coerce.number().int().min(0, "Stock cannot be negative"),
    hsnCode: z.string().trim().min(4, "Valid HSN code required").max(12),
    gstRate: z.coerce.number().min(0).max(28),
    brandId: z.string().min(1, "Brand is required"),
    categoryId: z.string().min(1, "Category is required"),
    vendorTag: z.string().trim().min(2).optional(),
    description: z.string().trim().min(10, "Description must be at least 10 characters"),
    specs: z.record(z.string().trim().min(1), z.string().trim().min(1)).default({}),
    images: z.array(z.string().trim().min(1)).default([]),
    documents: z.array(productDocumentSchema).default([]),
    isNewArrival: z.boolean().default(true),
    isFeatured: z.boolean().default(false),
  })
  .refine((row) => row.mrp >= row.price, {
    message: "MRP must be greater than or equal to Price",
    path: ["mrp"],
  })
  .refine((row) => row.images.length > 0 || row.documents.length > 0, {
    message: "Attach at least one image or PDF datasheet",
    path: ["images"],
  });

const batchMediaImportSchema = z.object({
  items: z.array(mediaImportItemSchema).min(1, "Add at least one product item").max(200),
});

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as unknown;
    const parsed = batchMediaImportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid product batch payload",
        },
        { status: 400 }
      );
    }

    const [brands, categories] = await Promise.all([
      prisma.brand.findMany({ select: { id: true, name: true } }),
      prisma.category.findMany({ select: { id: true, name: true } }),
    ]);
    const brandMap = new Map(brands.map((b) => [b.id, b]));
    const categorySet = new Set(categories.map((c) => c.id));

    let created = 0;
    let updated = 0;
    let failed = 0;
    const results: Array<{
      index: number;
      sku: string;
      slug: string;
      status: "CREATED" | "UPDATED" | "FAILED";
      message: string;
    }> = [];

    for (let i = 0; i < parsed.data.items.length; i++) {
      const item = parsed.data.items[i];
      const brand = brandMap.get(item.brandId);

      if (!brand || !categorySet.has(item.categoryId)) {
        failed++;
        results.push({
          index: i + 1,
          sku: item.sku,
          slug: "",
          status: "FAILED",
          message: "Selected Brand or Category does not exist.",
        });
        continue;
      }

      try {
        const existingVariant = await prisma.productVariant.findUnique({
          where: { sku: item.sku },
          include: { product: { select: { id: true, slug: true } } },
        });

        if (existingVariant) {
          await prisma.$transaction([
            prisma.productVariant.update({
              where: { id: existingVariant.id },
              data: {
                optionName: item.optionName,
                optionValue: item.optionValue,
                price: item.price,
                mrp: item.mrp,
                stockQty: item.stockQty,
              },
            }),
            prisma.product.update({
              where: { id: existingVariant.productId },
              data: {
                title: item.title,
                description: item.description,
                hsnCode: item.hsnCode,
                gstRate: item.gstRate,
                brandId: item.brandId,
                categoryId: item.categoryId,
                specsJson: JSON.stringify(item.specs),
                ...(item.images.length > 0
                  ? { imagesJson: JSON.stringify(item.images) }
                  : {}),
                ...(item.documents.length > 0
                  ? { documentsJson: JSON.stringify(item.documents) }
                  : {}),
              },
            }),
          ]);

          updated++;
          results.push({
            index: i + 1,
            sku: item.sku,
            slug: existingVariant.product.slug,
            status: "UPDATED",
            message: `Updated existing SKU ${item.sku} on "${item.title}"`,
          });
          continue;
        }

        const baseSlug =
          slugifyText(item.slug ?? item.title) ||
          `tool-${slugifyText(item.sku)}`;
        let uniqueSlug = baseSlug;
        let suffix = 2;
        while (await prisma.product.findUnique({ where: { slug: uniqueSlug } })) {
          uniqueSlug = `${baseSlug}-${suffix++}`;
        }

        const createdProduct = await prisma.product.create({
          data: {
            title: item.title,
            slug: uniqueSlug,
            skuPrefix: item.skuPrefix,
            description: item.description,
            vendorTag: item.vendorTag ?? `${brand.name} | Likedesign Cutters`,
            hsnCode: item.hsnCode,
            gstRate: item.gstRate,
            brandId: item.brandId,
            categoryId: item.categoryId,
            specsJson: JSON.stringify(item.specs),
            imagesJson: JSON.stringify(item.images),
            documentsJson: JSON.stringify(item.documents),
            isNewArrival: item.isNewArrival,
            isFeatured: item.isFeatured,
            variants: {
              create: {
                sku: item.sku,
                optionName: item.optionName,
                optionValue: item.optionValue,
                price: item.price,
                mrp: item.mrp,
                stockQty: item.stockQty,
              },
            },
          },
        });

        created++;
        results.push({
          index: i + 1,
          sku: item.sku,
          slug: createdProduct.slug,
          status: "CREATED",
          message: `Created "${createdProduct.title}" (SKU ${item.sku})`,
        });
      } catch (rowErr) {
        failed++;
        results.push({
          index: i + 1,
          sku: item.sku,
          slug: "",
          status: "FAILED",
          message:
            rowErr instanceof Error
              ? rowErr.message
              : "Failed to save product",
        });
      }
    }

    return NextResponse.json({
      summary: {
        total: parsed.data.items.length,
        created,
        updated,
        failed,
      },
      results,
    });
  } catch (err) {
    console.error("Media batch import error:", err);
    return NextResponse.json(
      { error: "Failed to save imported products" },
      { status: 500 }
    );
  }
}
