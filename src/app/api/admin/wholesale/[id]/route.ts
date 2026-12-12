import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";
import { adminWholesalePatchSchema } from "@/lib/validators";

interface WholesaleRouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: WholesaleRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as unknown;
    const parsed = adminWholesalePatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid wholesale status",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.wholesaleInquiry.findUnique({
      where: { id },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Wholesale inquiry not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.wholesaleInquiry.update({
      where: { id },
      data: { status: parsed.data.status },
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "WHOLESALE_STATUS_UPDATE",
      entityType: "WholesaleInquiry",
      entityId: updated.id,
      details: { companyName: updated.companyName, status: updated.status },
      request,
    });

    return NextResponse.json({ inquiry: updated });
  } catch (err) {
    console.error("Admin wholesale PATCH error:", err);
    return NextResponse.json(
      { error: "Failed to update inquiry status" },
      { status: 500 }
    );
  }
}
