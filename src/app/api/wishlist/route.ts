import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/security";

const wishlistToggleSchema = z.object({
  productId: z.string().min(1),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, productIds: [], items: [] });
  }

  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          brand: { select: { name: true, slug: true } },
          category: { select: { name: true, slug: true } },
          variants: { orderBy: { price: "asc" } },
        },
      },
    },
  });

  return NextResponse.json({
    authenticated: true,
    productIds: rows.map((r) => r.productId),
    items: rows.map((r) => r.product),
  });
}

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Sign in to save items to your wishlist." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = wishlistToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
    }

    const existing = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: session.userId,
          productId: parsed.data.productId,
        },
      },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return NextResponse.json({ saved: false, productId: parsed.data.productId });
    }

    await prisma.wishlistItem.create({
      data: {
        userId: session.userId,
        productId: parsed.data.productId,
      },
    });

    return NextResponse.json(
      { saved: true, productId: parsed.data.productId },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to update wishlist" },
      { status: 500 }
    );
  }
}
