import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession, normalizeIndianPhone } from "@/lib/auth";
import { shippingAddressSchema } from "@/lib/validators";

const createAddressSchema = shippingAddressSchema.extend({
  isDefault: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as unknown;
    const parsed = createAddressSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid address fields" },
        { status: 400 }
      );
    }

    const existingCount = await prisma.address.count({
      where: { userId: session.userId },
    });
    const shouldBeDefault = Boolean(parsed.data.isDefault) || existingCount === 0;

    const address = await prisma.$transaction(async (tx) => {
      if (shouldBeDefault) {
        await tx.address.updateMany({
          where: { userId: session.userId },
          data: { isDefault: false },
        });
      }
      return tx.address.create({
        data: {
          userId: session.userId,
          fullName: parsed.data.fullName,
          phone: normalizeIndianPhone(parsed.data.phone),
          line1: parsed.data.line1,
          line2: parsed.data.line2 || null,
          city: parsed.data.city,
          state: parsed.data.state,
          pincode: parsed.data.pincode,
          isDefault: shouldBeDefault,
        },
      });
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to save address" },
      { status: 500 }
    );
  }
}
