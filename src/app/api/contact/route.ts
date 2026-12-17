import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizeIndianPhone } from "@/lib/auth";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/security";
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
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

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

    const ticketNumber = `LSC-SUP-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    await prisma.contactTicket.create({
      data: {
        ticketNumber,
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: normalizeIndianPhone(parsed.data.phone),
        orderNumber: parsed.data.orderNumber?.trim() || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });

    return NextResponse.json(
      {
        ticketId: ticketNumber,
        message:
          "Message received! Our Likedesign Cutters industrial support team will reply within 1 business day.",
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
