import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  normalizeIndianPhone,
  setSessionCookie,
  signSessionToken,
} from "@/lib/auth";
import { otpVerifySchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = otpVerifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid OTP verification input" },
        { status: 400 }
      );
    }

    const phone = normalizeIndianPhone(parsed.data.phone);
    const code = parsed.data.code.trim();

    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        phone,
        code,
        used: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otpRecord) {
      return NextResponse.json(
        { error: "Invalid or expired OTP. Please request a fresh 6-digit code." },
        { status: 401 }
      );
    }

    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { used: true },
    });

    let user = await prisma.user.findUnique({
      where: { phone },
    });

    if (user?.role === "ADMIN") {
      return NextResponse.json(
        {
          error:
            "Administrator accounts must sign in using email and password on the Admin Login page.",
        },
        { status: 403 }
      );
    }

    if (!user) {
      const randomPassword = crypto.randomBytes(16).toString("hex");
      user = await prisma.user.create({
        data: {
          name: `Customer ${phone.slice(-4)}`,
          email: `mobile-${phone}@otp.jaibros.local`,
          phone,
          passwordHash: await hashPassword(randomPassword),
          role: "CUSTOMER",
        },
      });
    }

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        companyName: user.companyName,
        gstin: user.gstin,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify OTP" },
      { status: 500 }
    );
  }
}
