import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { phoneSchema } from "@/lib/validators";

const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Your name is required"),
  email: z.string().trim().email("Valid email address is required"),
  phone: phoneSchema,
  orderNumber: z.string().trim().optional(),
  subject: z.string().trim().min(3, "Subject is required").max(120),
  message: z
    .string()
    .trim()
    .min(10, "Please include at least 10 characters in your message")
    .max(2000),
});

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = contactMessageSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Please check all contact fields",
        },
        { status: 400 }
      );
    }

    const ticketId = `JB-SUP-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    console.info(
      `[CONTACT_TICKET] ${ticketId} | From: ${parsed.data.name} (${parsed.data.email}) | Order: ${parsed.data.orderNumber || "N/A"} | Subject: ${parsed.data.subject}`
    );

    return NextResponse.json(
      {
        ticketId,
        message:
          "Message received! Our Delhi industrial support team will reply within 1 business day.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to send contact message" },
      { status: 500 }
    );
  }
}
