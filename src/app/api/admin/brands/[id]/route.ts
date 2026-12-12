import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin, writeAuditLog } from "@/lib/security";
import { adminBrandPayloadSchema } from "@/lib/validators";

interface BrandContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: BrandContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as unknown;
    const parsed = adminBrandPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid brand payload" },
        { status: 400 }
      );
    }

    const brand = await prisma.brand.update({
      where: { id },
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
      action: "BRAND_UPDATE",
      entityType: "Brand",
      entityId: brand.id,
      details: { name: brand.name },
      request,
    });

    return NextResponse.json({ brand });
  } catch {
    return NextResponse.json(
      { error: "Failed to update brand" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: BrandContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const productCount = await prisma.product.count({ where: { brandId: id } });
    if (productCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete brand with ${productCount} assigned products.` },
        { status: 409 }
      );
    }

    const deleted = await prisma.brand.delete({ where: { id } });
    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "BRAND_DELETE",
      entityType: "Brand",
      entityId: id,
      details: { name: deleted.name },
      request,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete brand" },
      { status: 500 }
    );
  }
}
