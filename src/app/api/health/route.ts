import { NextResponse } from "next/server";
import { isPostgresDatabase, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [categories, brands, products, variants, orders] = await Promise.all([
      prisma.category.count(),
      prisma.brand.count(),
      prisma.product.count(),
      prisma.productVariant.count(),
      prisma.order.count(),
    ]);

    return NextResponse.json({
      status: "ok",
      database: isPostgresDatabase() ? "postgresql" : "sqlite",
      counts: { categories, brands, products, variants, orders },
    });
  } catch (error) {
    return NextResponse.json(
      { status: "error", message: String(error) },
      { status: 500 }
    );
  }
}
