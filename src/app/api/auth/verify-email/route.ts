import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/email";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import {
  generateSecureToken,
  sha256Hex,
  verifySameOrigin,
} from "@/lib/security";

const verifyBodySchema = z.object({
  token: z.string().trim().min(16, "Invalid verification token"),
});

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const rl = checkRateLimit(`auth:verify-email:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = verifyBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid verification token" },
        { status: 400 }
      );
    }

    const tokenHash = sha256Hex(parsed.data.token);
    const record = await prisma.verificationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !record ||
      record.type !== "EMAIL_VERIFY" ||
      record.usedAt !== null ||
      record.expiresAt <= new Date()
    ) {
      return NextResponse.json(
        { error: "Verification link is invalid or has expired." },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.verificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      prisma.user.update({
        where: { id: record.userId },
        data: { emailVerifiedAt: new Date() },
      }),
    ]);

    return NextResponse.json({
      verified: true,
      email: record.email,
      message: "Your email address has been verified.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify email" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`auth:resend-verify:${session.userId}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Please wait ${rl.retryAfterSeconds}s before requesting another link.` },
      { status: 429 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, name: true, email: true, emailVerifiedAt: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (user.emailVerifiedAt) {
      return NextResponse.json({ alreadyVerified: true, message: "Email is already verified." });
    }
    if (user.email.endsWith("@otp.likestorecutters.local")) {
      return NextResponse.json(
        { error: "Update your account with a real email address first." },
        { status: 400 }
      );
    }

    const rawToken = generateSecureToken(24);
    await prisma.$transaction([
      prisma.verificationToken.updateMany({
        where: { userId: user.id, type: "EMAIL_VERIFY", usedAt: null },
        data: { usedAt: new Date() },
      }),
      prisma.verificationToken.create({
        data: {
          userId: user.id,
          email: user.email,
          type: "EMAIL_VERIFY",
          tokenHash: sha256Hex(rawToken),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      }),
    ]);

    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL?.trim() || "http://localhost:3000";
    const verifyUrl = `${baseUrl}/verify-email?token=${rawToken}`;
    const result = await sendVerificationEmail(user.email, user.name, verifyUrl);

    return NextResponse.json({
      sent: result.sent,
      configured: result.configured,
      message: result.sent
        ? `Verification link sent to ${user.email}.`
        : "Email transport is not configured in environment variables (SMTP/Resend). Verification link has been logged on the server.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to send verification link" },
      { status: 500 }
    );
  }
}
