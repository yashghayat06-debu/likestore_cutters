import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const createReviewBodySchema = z.object({
  userName: z.string().trim().min(2, "Your name is required").max(80),
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(5, "Please share at least 5 characters about tool performance")
    .max(1000),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = (await request.json()) as unknown;
    const parsed = createReviewBodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid review submission",
        },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    const session = await getSession();
    let verifiedPurchase = false;
    if (session) {
      const priorOrder = await prisma.orderItem.findFirst({
        where: {
          productId: product.id,
          order: { userId: session.userId },
        },
        select: { id: true },
      });
      verifiedPurchase = Boolean(priorOrder);
    }

    const result = await prisma.$transaction(async (tx) => {
      const createdReview = await tx.review.create({
        data: {
          productId: product.id,
          userName: parsed.data.userName,
          rating: parsed.data.rating,
          comment: parsed.data.comment,
          verifiedPurchase,
        },
      });

      const aggregate = await tx.review.aggregate({
        where: { productId: product.id },
        _avg: { rating: true },
        _count: { rating: true },
      });

      const avgRating = Number((aggregate._avg.rating ?? parsed.data.rating).toFixed(1));
      const totalReviews = aggregate._count.rating;

      await tx.product.update({
        where: { id: product.id },
        data: {
          rating: avgRating,
          reviewCount: totalReviews,
        },
      });

      return {
        review: createdReview,
        rating: avgRating,
        reviewCount: totalReviews,
      };
    });

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit product review" },
      { status: 500 }
    );
  }
}
