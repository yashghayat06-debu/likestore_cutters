import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/security";
import { restockAlertSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const rl = checkRateLimit(`restock:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = restockAlertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid restock alert request" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.restockAlert.findFirst({
      where: {
        productId: parsed.data.productId,
        variantId: parsed.data.variantId ?? null,
        email,
      },
    });

    if (!existing) {
      await prisma.restockAlert.create({
        data: {
          productId: parsed.data.productId,
          variantId: parsed.data.variantId ?? null,
          email,
        },
      });
    }

    return NextResponse.json(
      {
        ok: true,
        message: `You will be notified at ${email} as soon as stock arrives.`,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to save restock alert" },
      { status: 500 }
    );
  }
}
