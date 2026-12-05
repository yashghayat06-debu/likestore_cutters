import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { slugifyText } from "@/lib/csv";
import { adminCsvRowSchema } from "@/lib/validators";

const bulkImportSchema = z.object({
  rows: z.array(z.record(z.string(), z.unknown())).min(1, "No CSV rows supplied").max(500),
});

function pickToolImageForCategory(categoryName: string): string {
  const lower = categoryName.toLowerCase();
  if (lower.includes("thread")) return "/images/tools/16er-ir-threading-insert.svg";
  if (lower.includes("mill")) return "/images/tools/3pkt-milling-insert.svg";
  if (lower.includes("turn") || lower.includes("insert")) {
    return "/images/tools/cnmg-turning-insert.svg";
  }
  if (lower.includes("collet") || lower.includes("er")) {
    return "/images/tools/er32-precision-collet.svg";
  }
  if (lower.includes("holder") || lower.includes("bt40")) {
    return "/images/tools/bt40-er32-holder.svg";
  }
  if (lower.includes("drill")) return "/images/tools/hss-m35-drill-set.svg";
  if (lower.includes("measur") || lower.includes("caliper") || lower.includes("micrometer")) {
    return "/images/tools/insize-digital-caliper.svg";
  }
  if (lower.includes("oil") || lower.includes("clean")) {
    return "/images/tools/oks-cutting-oil.svg";
  }
  return "/images/tools/endmill-60hrc.svg";
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as unknown;
    const parsedBody = bulkImportSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error:
            parsedBody.error.issues[0]?.message ?? "Invalid CSV import payload",
        },
        { status: 400 }
      );
    }

    const [existingBrands, existingCategories] = await Promise.all([
      prisma.brand.findMany(),
      prisma.category.findMany(),
    ]);

    const brandBySlug = new Map(existingBrands.map((b) => [b.slug, b]));
    const brandByLowerName = new Map(
      existingBrands.map((b) => [b.name.toLowerCase(), b])
    );

    const categoryBySlug = new Map(existingCategories.map((c) => [c.slug, c]));
    const categoryByLowerName = new Map(
      existingCategories.map((c) => [c.name.toLowerCase(), c])
    );

    let created = 0;
    let updated = 0;
    let failed = 0;
    let brandsCreated = 0;
    let categoriesCreated = 0;
    let productsCreated = 0;

    const results: Array<{
      rowNumber: number;
      sku: string;
      status: "CREATED" | "UPDATED" | "FAILED";
      message: string;
    }> = [];

    for (let i = 0; i < parsedBody.data.rows.length; i++) {
      const rowNum = i + 2;
      const rawRow = parsedBody.data.rows[i];
      const parsedRow = adminCsvRowSchema.safeParse(rawRow);

      if (!parsedRow.success) {
        failed++;
        results.push({
          rowNumber: rowNum,
          sku: String(rawRow.sku ?? "—"),
          status: "FAILED",
          message: parsedRow.error.issues.map((iss) => iss.message).join("; "),
        });
        continue;
      }

      const row = parsedRow.data;

      try {
        const brandSlug = slugifyText(row.brand) || "industrial-brand";
        let brand =
          brandByLowerName.get(row.brand.toLowerCase()) ??
          brandBySlug.get(brandSlug);

        if (!brand) {
          brand = await prisma.brand.create({
            data: {
              name: row.brand,
              slug: brandSlug,
              logoUrl: "/images/brands/tabikut.svg",
              description: `${row.brand} precision CNC tooling and industrial supplies.`,
            },
          });
          brandBySlug.set(brand.slug, brand);
          brandByLowerName.set(brand.name.toLowerCase(), brand);
          brandsCreated++;
        }

        const catSlug = slugifyText(row.category) || "cnc-tooling";
        let category =
          categoryByLowerName.get(row.category.toLowerCase()) ??
          categoryBySlug.get(catSlug);

        if (!category) {
          category = await prisma.category.create({
            data: {
              name: row.category,
              slug: catSlug,
              imageUrl: "/images/categories/carbide-insert.svg",
              displayOrder: categoryBySlug.size + 1,
            },
          });
          categoryBySlug.set(category.slug, category);
          categoryByLowerName.set(category.name.toLowerCase(), category);
          categoriesCreated++;
        }

        const productSlug = slugifyText(row.title) || `product-${slugifyText(row.sku)}`;
        let product = await prisma.product.findUnique({
          where: { slug: productSlug },
        });

        if (!product) {
          const skuPrefix = row.sku.split("-").slice(0, 2).join("-") || row.sku;
          product = await prisma.product.create({
            data: {
              title: row.title,
              slug: productSlug,
              skuPrefix,
              description: `${row.title} supplied by ${brand.name} under HSN ${row.hsn_code}. Suitable for CNC machining centers with full ${row.gst_rate}% GST invoice support.`,
              vendorTag: `${brand.name} | HMRPL`,
              hsnCode: row.hsn_code,
              gstRate: row.gst_rate,
              brandId: brand.id,
              categoryId: category.id,
              specsJson: JSON.stringify({
                Brand: brand.name,
                Category: category.name,
                "HSN Code": row.hsn_code,
              }),
              imagesJson: JSON.stringify([
                pickToolImageForCategory(category.name),
              ]),
              isNewArrival: true,
              isFeatured: false,
            },
          });
          productsCreated++;
        }

        const existingVariant = await prisma.productVariant.findUnique({
          where: { sku: row.sku },
        });

        if (existingVariant) {
          await prisma.productVariant.update({
            where: { id: existingVariant.id },
            data: {
              optionName: row.option_name,
              optionValue: row.option_value,
              price: row.price,
              mrp: row.mrp,
              stockQty: row.stock_qty,
            },
          });
          updated++;
          results.push({
            rowNumber: rowNum,
            sku: row.sku,
            status: "UPDATED",
            message: `Updated variant ${row.sku} on "${product.title}"`,
          });
        } else {
          await prisma.productVariant.create({
            data: {
              productId: product.id,
              sku: row.sku,
              optionName: row.option_name,
              optionValue: row.option_value,
              price: row.price,
              mrp: row.mrp,
              stockQty: row.stock_qty,
            },
          });
          created++;
          results.push({
            rowNumber: rowNum,
            sku: row.sku,
            status: "CREATED",
            message: `Created variant ${row.sku} under "${product.title}"`,
          });
        }
      } catch (rowErr) {
        failed++;
        results.push({
          rowNumber: rowNum,
          sku: row.sku,
          status: "FAILED",
          message:
            rowErr instanceof Error
              ? rowErr.message
              : "Database upsert failed for row",
        });
      }
    }

    return NextResponse.json({
      summary: {
        total: parsedBody.data.rows.length,
        created,
        updated,
        failed,
        brandsCreated,
        categoriesCreated,
        productsCreated,
      },
      results,
    });
  } catch (err) {
    console.error("Bulk CSV import error:", err);
    return NextResponse.json(
      { error: "Failed to process bulk CSV import" },
      { status: 500 }
    );
  }
}
