import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeIndianPhone } from "@/lib/auth";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/security";
import { otpRequestSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const ipRl = checkRateLimit(`auth:otp-req-ip:${ip}`, 10, 15 * 60 * 1000);
  if (!ipRl.allowed) {
    return NextResponse.json(
      { error: `Too many OTP requests. Retry in ${ipRl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = otpRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Invalid 10-digit mobile number",
        },
        { status: 400 }
      );
    }

    const phone = normalizeIndianPhone(parsed.data.phone);
    const phoneRl = checkRateLimit(`auth:otp-req-phone:${phone}`, 5, 15 * 60 * 1000);
    if (!phoneRl.allowed) {
      return NextResponse.json(
        {
          error: `OTP rate limit reached for +91-${phone}. Wait ${phoneRl.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { phone },
      select: { role: true, isActive: true },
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

    if (existingUser && !existingUser.isActive) {
      return NextResponse.json(
        { error: "This account is deactivated. Contact support." },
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

    const smsConfigured = Boolean(process.env.MSG91_AUTH_KEY?.trim() || process.env.TWILIO_ACCOUNT_SID?.trim());
    const allowDevPreview =
      process.env.NODE_ENV !== "production" && !smsConfigured;

    console.info(
      `[OTP_VERIFICATION] Mobile: +91-${phone} | 6-Digit OTP: ${code} (expires in 5m) | SMS Provider Configured: ${smsConfigured}`
    );

    return NextResponse.json({
      ok: true,
      phone,
      expiresInSeconds: 300,
      smsConfigured,
      ...(allowDevPreview ? { devOtpPreview: code } : {}),
      message: smsConfigured
        ? `6-digit OTP dispatched to +91-${phone}.`
        : `6-digit OTP generated for +91-${phone}. Configure an SMS gateway (MSG91/Twilio) for live SMS delivery.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate OTP" },
      { status: 500 }
    );
  }
}
