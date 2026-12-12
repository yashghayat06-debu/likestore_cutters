import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin, writeAuditLog } from "@/lib/security";
import { adminBrandPayloadSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ brands });
}

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as unknown;
    const parsed = adminBrandPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid brand payload" },
        { status: 400 }
      );
    }

    const existing = await prisma.brand.findFirst({
      where: { OR: [{ slug: parsed.data.slug }, { name: parsed.data.name }] },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Brand name or slug already exists." },
        { status: 409 }
      );
    }

    const brand = await prisma.brand.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        logoUrl: parsed.data.logoUrl,
        description: parsed.data.description || null,
      },
      include: { _count: { select: { products: true } } },
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "BRAND_CREATE",
      entityType: "Brand",
      entityId: brand.id,
      details: { name: brand.name },
      request,
    });

    return NextResponse.json({ brand }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create brand" },
      { status: 500 }
    );
  }
}
