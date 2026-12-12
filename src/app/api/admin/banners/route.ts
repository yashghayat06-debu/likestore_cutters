import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin, writeAuditLog } from "@/lib/security";
import { adminBannerPayloadSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const banners = await prisma.heroBanner.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ banners });
}

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as unknown;
    const parsed = adminBannerPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid banner payload" },
        { status: 400 }
      );
    }

    const banner = await prisma.heroBanner.create({
      data: {
        ...parsed.data,
        secondaryLabel: parsed.data.secondaryLabel || null,
        secondaryHref: parsed.data.secondaryHref || null,
      },
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "BANNER_CREATE",
      entityType: "HeroBanner",
      entityId: banner.id,
      details: { title: banner.title },
      request,
    });

    return NextResponse.json({ banner }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create homepage banner" },
      { status: 500 }
    );
  }
}
