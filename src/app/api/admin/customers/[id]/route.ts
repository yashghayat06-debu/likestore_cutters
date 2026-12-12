import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin, writeAuditLog } from "@/lib/security";
import { adminCustomerPatchSchema } from "@/lib/validators";

interface CustomerContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: CustomerContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as unknown;
    const parsed = adminCustomerPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target || target.role === "ADMIN") {
      return NextResponse.json(
        { error: "Customer account not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive: parsed.data.isActive },
      select: { id: true, email: true, isActive: true },
    });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: parsed.data.isActive ? "CUSTOMER_ACTIVATE" : "CUSTOMER_SUSPEND",
      entityType: "User",
      entityId: updated.id,
      details: { email: updated.email, isActive: updated.isActive },
      request,
    });

    return NextResponse.json({ customer: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update customer status" },
      { status: 500 }
    );
  }
}
