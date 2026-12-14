import { NextResponse } from "next/server";
import { ciContains, prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  const customers = await prisma.user.findMany({
    where: {
      role: "CUSTOMER",
      ...(q
        ? {
            OR: [
              { name: ciContains(q) },
              { email: ciContains(q) },
              { phone: ciContains(q) },
              { companyName: ciContains(q) },
              { gstin: ciContains(q) },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      companyName: true,
      gstin: true,
      emailVerifiedAt: true,
      phoneVerifiedAt: true,
      isActive: true,
      createdAt: true,
      orders: {
        select: { id: true, totalAmount: true, fulfillmentStatus: true },
      },
    },
  });

  return NextResponse.json({ customers });
}
