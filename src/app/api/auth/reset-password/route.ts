import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { sha256Hex, verifySameOrigin } from "@/lib/security";
import { resetPasswordSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const rl = checkRateLimit(`auth:reset:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid password reset input" },
        { status: 400 }
      );
    }

    const tokenHash = sha256Hex(parsed.data.token);
    const record = await prisma.verificationToken.findUnique({
      where: { tokenHash },
    });

    if (
      !record ||
      record.type !== "PASSWORD_RESET" ||
      record.usedAt !== null ||
      record.expiresAt <= new Date()
    ) {
      return NextResponse.json(
        { error: "Reset link is invalid or has expired. Please request a new one." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    await prisma.$transaction([
      prisma.verificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully. You can now sign in.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to reset password" },
      { status: 500 }
    );
  }
}
