import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status")?.trim();

    const inquiries = await prisma.wholesaleInquiry.findMany({
      where:
        status && status !== "ALL"
          ? { status: status as "NEW" | "QUOTED" | "CLOSED" }
          : undefined,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ inquiries });
  } catch (err) {
    console.error("Admin wholesale GET error:", err);
    return NextResponse.json(
      { error: "Failed to load wholesale inquiries" },
      { status: 500 }
    );
  }
}
