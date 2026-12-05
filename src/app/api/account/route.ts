import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, setSessionCookie, signSessionToken } from "@/lib/auth";
import { accountProfileSchema } from "@/lib/validators";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        companyName: true,
        gstin: true,
        createdAt: true,
        addresses: {
          orderBy: [{ isDefault: "desc" }, { id: "asc" }],
        },
        orders: {
          orderBy: { createdAt: "desc" },
          include: {
            items: {
              include: {
                product: {
                  select: {
                    slug: true,
                    imagesJson: true,
                    vendorTag: true,
                    gstRate: true,
                  },
                },
                variant: {
                  select: {
                    optionName: true,
                    stockQty: true,
                    mrp: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json(
      { error: "Failed to load account profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as unknown;
    const parsed = accountProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: {
        name: parsed.data.name,
        companyName: parsed.data.companyName || null,
        gstin: parsed.data.gstin ?? null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        companyName: true,
        gstin: true,
      },
    });

    const token = await signSessionToken({
      userId: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
    });
    await setSessionCookie(token);

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update account profile" },
      { status: 500 }
    );
  }
}
