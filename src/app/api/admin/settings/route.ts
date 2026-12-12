import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin, writeAuditLog } from "@/lib/security";
import { getShippingConfig, getSiteContentConfig } from "@/lib/store-settings";
import { adminSettingsPayloadSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const [shippingConfig, siteContent] = await Promise.all([
    getShippingConfig(),
    getSiteContentConfig(),
  ]);
  return NextResponse.json({ shippingConfig, siteContent });
}

export async function PUT(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as unknown;
    const parsed = adminSettingsPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid settings payload" },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.storeSetting.upsert({
        where: { key: "shipping_config" },
        update: { valueJson: JSON.stringify(parsed.data.shippingConfig) },
        create: {
          key: "shipping_config",
          valueJson: JSON.stringify(parsed.data.shippingConfig),
        },
      }),
      prisma.storeSetting.upsert({
        where: { key: "site_content" },
        update: { valueJson: JSON.stringify(parsed.data.siteContent) },
        create: {
          key: "site_content",
          valueJson: JSON.stringify(parsed.data.siteContent),
        },
      }),
    ]);

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "SETTINGS_UPDATE",
      entityType: "StoreSetting",
      entityId: "shipping_config+site_content",
      details: {
        freeThreshold: parsed.data.shippingConfig.freeThreshold,
        brandName: parsed.data.siteContent.brandName,
      },
      request,
    });

    return NextResponse.json({
      ok: true,
      shippingConfig: parsed.data.shippingConfig,
      siteContent: parsed.data.siteContent,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save store settings" },
      { status: 500 }
    );
  }
}
