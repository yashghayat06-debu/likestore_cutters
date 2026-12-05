import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeIndianPhone } from "@/lib/auth";
import { otpRequestSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = otpRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid 10-digit mobile number" },
        { status: 400 }
      );
    }

    const phone = normalizeIndianPhone(parsed.data.phone);
    const existingUser = await prisma.user.findUnique({
      where: { phone },
      select: { role: true },
    });

    if (existingUser?.role === "ADMIN") {
      return NextResponse.json(
        {
          error:
            "Administrator accounts must sign in using email and password on the Admin Login page.",
        },
        { status: 403 }
      );
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.$transaction([
      prisma.otpCode.updateMany({
        where: { phone, used: false },
        data: { used: true },
      }),
      prisma.otpCode.create({
        data: {
          phone,
          code,
          expiresAt,
          used: false,
        },
      }),
    ]);

    console.info(`[OTP_DEMO] Mobile: ${phone} | 6-Digit OTP: ${code} (expires in 5m)`);

    return NextResponse.json({
      ok: true,
      phone,
      expiresInSeconds: 300,
      demoOtp: code,
      message: `6-digit OTP sent to +91-${phone} (Demo OTP: ${code})`,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate OTP" },
      { status: 500 }
    );
  }
}
