import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import {
  generateSecureToken,
  sha256Hex,
  verifySameOrigin,
} from "@/lib/security";
import { forgotPasswordSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const rl = checkRateLimit(`auth:forgot:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email address" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, isActive: true },
    });

    if (user && user.isActive && !user.email.endsWith("@otp.likestorecutters.local")) {
      const rawToken = generateSecureToken(24);
      await prisma.$transaction([
        prisma.verificationToken.updateMany({
          where: { userId: user.id, type: "PASSWORD_RESET", usedAt: null },
          data: { usedAt: new Date() },
        }),
        prisma.verificationToken.create({
          data: {
            userId: user.id,
            email: user.email,
            type: "PASSWORD_RESET",
            tokenHash: sha256Hex(rawToken),
            expiresAt: new Date(Date.now() + 30 * 60 * 1000),
          },
        }),
      ]);

      const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL?.trim() || "http://localhost:3000";
      const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;
      await sendPasswordResetEmail(user.email, user.name, resetUrl);
    }

    return NextResponse.json({
      ok: true,
      message:
        "If an account exists for that email address, a password reset link has been sent (valid for 30 minutes).",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process password reset request" },
      { status: 500 }
    );
  }
}
