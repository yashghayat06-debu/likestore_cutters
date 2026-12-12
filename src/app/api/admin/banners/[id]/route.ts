import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin, writeAuditLog } from "@/lib/security";
import { adminBannerPayloadSchema } from "@/lib/validators";

interface BannerContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: BannerContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as unknown;
    const parsed = adminBannerPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid banner data" },
        { status: 400 }
      );
    }

    const banner = await prisma.heroBanner.update({
      where: { id },
      data: {
        ...parsed.data,
        secondaryLabel: parsed.data.secondaryLabel || null,
        secondaryHref: parsed.data.secondaryHref || null,
      },
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "BANNER_UPDATE",
      entityType: "HeroBanner",
      entityId: banner.id,
      details: { title: banner.title, isActive: banner.isActive },
      request,
    });

    return NextResponse.json({ banner });
  } catch {
    return NextResponse.json(
      { error: "Failed to update banner" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: BannerContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const deleted = await prisma.heroBanner.delete({ where: { id } });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "BANNER_DELETE",
      entityType: "HeroBanner",
      entityId: id,
      details: { title: deleted.title },
      request,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete banner" },
      { status: 500 }
    );
  }
}
