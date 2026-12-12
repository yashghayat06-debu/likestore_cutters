import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { DEFAULT_PRODUCT_IMAGE, safeJsonParse } from "@/lib/format";
import { verifySameOrigin } from "@/lib/security";

const syncCartSchema = z.object({
  items: z.array(
    z.object({
      variantId: z.string().min(1),
      quantity: z.number().int().min(1).max(500),
    })
  ),
  couponCode: z.string().trim().nullable().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, items: [] });
  }

  const cart = await prisma.cart.findUnique({
    where: { userId: session.userId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                select: {
                  id: true,
                  slug: true,
                  title: true,
                  vendorTag: true,
                  hsnCode: true,
                  gstRate: true,
                  imagesJson: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!cart) {
    return NextResponse.json({ authenticated: true, items: [], couponCode: null });
  }

  const items = cart.items
    .filter((row) => row.variant.stockQty > 0)
    .map((row) => {
      const images = safeJsonParse<string[]>(row.variant.product.imagesJson, []);
      return {
        productId: row.variant.product.id,
        variantId: row.variant.id,
        slug: row.variant.product.slug,
        title: row.variant.product.title,
        vendorTag: row.variant.product.vendorTag,
        sku: row.variant.sku,
        optionName: row.variant.optionName,
        optionValue: row.variant.optionValue,
        hsnCode: row.variant.product.hsnCode,
        gstRate: row.variant.product.gstRate,
        price: row.variant.price,
        mrp: row.variant.mrp,
        imageUrl: images[0] ?? DEFAULT_PRODUCT_IMAGE,
        quantity: Math.min(row.quantity, row.variant.stockQty),
        stockQty: row.variant.stockQty,
      };
    });

  return NextResponse.json({
    authenticated: true,
    items,
    couponCode: cart.couponCode,
  });
}

export async function PUT(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = syncCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid cart sync payload" },
        { status: 400 }
      );
    }

    const cart = await prisma.cart.upsert({
      where: { userId: session.userId },
      update: { couponCode: parsed.data.couponCode ?? null },
      create: {
        userId: session.userId,
        couponCode: parsed.data.couponCode ?? null,
      },
    });

    const validVariantIds = new Set(
      (
        await prisma.productVariant.findMany({
          where: {
            id: { in: parsed.data.items.map((i) => i.variantId) },
            stockQty: { gt: 0 },
          },
          select: { id: true },
        })
      ).map((v) => v.id)
    );

    await prisma.$transaction([
      prisma.cartItem.deleteMany({ where: { cartId: cart.id } }),
      ...parsed.data.items
        .filter((i) => validVariantIds.has(i.variantId))
        .map((i) =>
          prisma.cartItem.create({
            data: {
              cartId: cart.id,
              variantId: i.variantId,
              quantity: i.quantity,
            },
          })
        ),
    ]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to synchronize cart" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const session = await getSession();
  if (!session) return NextResponse.json({ ok: true });

  const cart = await prisma.cart.findUnique({
    where: { userId: session.userId },
  });
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    await prisma.cart.update({
      where: { id: cart.id },
      data: { couponCode: null },
    });
  }
  return NextResponse.json({ ok: true });
}
