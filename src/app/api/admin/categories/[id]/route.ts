import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin, writeAuditLog } from "@/lib/security";
import { adminCategoryPayloadSchema } from "@/lib/validators";

interface CategoryContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: CategoryContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as unknown;
    const parsed = adminCategoryPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid category data" },
        { status: 400 }
      );
    }

    const conflict = await prisma.category.findFirst({
      where: { slug: parsed.data.slug, id: { not: id } },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `Another category uses slug "${parsed.data.slug}".` },
        { status: 409 }
      );
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        imageUrl: parsed.data.imageUrl,
        parentId: parsed.data.parentId === id ? null : parsed.data.parentId || null,
        displayOrder: parsed.data.displayOrder,
      },
      include: {
        parent: { select: { id: true, name: true } },
        _count: { select: { products: true, children: true } },
      },
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "CATEGORY_UPDATE",
      entityType: "Category",
      entityId: category.id,
      details: { name: category.name, slug: category.slug },
      request,
    });

    return NextResponse.json({ category });
  } catch {
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: CategoryContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const productCount = await prisma.product.count({ where: { categoryId: id } });
    if (productCount > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete category with ${productCount} assigned products. Reassign products first.`,
        },
        { status: 409 }
      );
    }

    const deleted = await prisma.category.delete({ where: { id } });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "CATEGORY_DELETE",
      entityType: "Category",
      entityId: id,
      details: { name: deleted.name, slug: deleted.slug },
      request,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
