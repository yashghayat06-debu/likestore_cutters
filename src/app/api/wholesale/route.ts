import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { wholesaleInquirySchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = wholesaleInquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Please check all wholesale inquiry fields",
        },
        { status: 400 }
      );
    }

    const inquiry = await prisma.wholesaleInquiry.create({
      data: {
        contactName: parsed.data.contactName,
        companyName: parsed.data.companyName,
        gstin: parsed.data.gstin ?? null,
        phone: parsed.data.phone,
        email: parsed.data.email,
        requirementsText: parsed.data.requirementsText,
        status: "NEW",
      },
    });

    return NextResponse.json(
      {
        message: "Wholesale RFQ submitted successfully. Our industrial sales desk will respond within 4 business hours.",
        inquiryId: inquiry.id,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to submit wholesale inquiry" },
      { status: 500 }
    );
  }
}
