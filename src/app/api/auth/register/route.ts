import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  normalizeIndianPhone,
  setSessionCookie,
  signSessionToken,
} from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/email";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import {
  generateSecureToken,
  sha256Hex,
  verifySameOrigin,
} from "@/lib/security";
import { registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const rl = checkRateLimit(`auth:register:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Too many registration attempts. Retry in ${rl.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid registration details",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const phone = normalizeIndianPhone(parsed.data.phone);

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
      select: { email: true, phone: true },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            existing.email === email
              ? "An account with this email already exists."
              : "An account with this mobile number already exists.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        phone,
        passwordHash,
        role: "CUSTOMER",
        companyName: parsed.data.companyName || null,
        gstin: parsed.data.gstin ?? null,
      },
    });

    const rawVerifyToken = generateSecureToken(24);
    await prisma.verificationToken.create({
      data: {
        userId: user.id,
        email: user.email,
        type: "EMAIL_VERIFY",
        tokenHash: sha256Hex(rawVerifyToken),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL?.trim() || "http://localhost:3000";
    const verifyUrl = `${baseUrl}/verify-email?token=${rawVerifyToken}`;
    const emailResult = await sendVerificationEmail(
      user.email,
      user.name,
      verifyUrl
    );

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    await setSessionCookie(token);

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          companyName: user.companyName,
          gstin: user.gstin,
          emailVerified: false,
        },
        verificationEmailSent: emailResult.sent,
        emailConfigured: emailResult.configured,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create account" },
      { status: 500 }
    );
  }
}
