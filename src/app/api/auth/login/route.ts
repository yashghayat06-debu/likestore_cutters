import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  normalizeIndianPhone,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { verifySameOrigin, writeAuditLog } from "@/lib/security";
import { loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const rl = checkRateLimit(`auth:login:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Too many login attempts. Please retry in ${rl.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid login credentials",
        },
        { status: 400 }
      );
    }

    const rawIdentifier = (
      parsed.data.identifier ??
      parsed.data.email ??
      ""
    ).trim();
    const isEmail = rawIdentifier.includes("@");
    const emailLookup = rawIdentifier.toLowerCase();
    const phoneLookup = normalizeIndianPhone(rawIdentifier);

    const user = isEmail
      ? await prisma.user.findUnique({ where: { email: emailLookup } })
      : await prisma.user.findFirst({
          where: {
            OR: [{ phone: phoneLookup }, { email: emailLookup }],
          },
        });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email/mobile or password" },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        {
          error:
            "This account has been deactivated. Please contact Likedesign Cutters support.",
        },
        { status: 403 }
      );
    }

    const isValid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid email/mobile or password" },
        { status: 401 }
      );
    }

    if (parsed.data.portal === "ADMIN" && user.role !== "ADMIN") {
      return NextResponse.json(
        {
          error:
            "Access denied: Administrator privileges are required. Please use the Customer Login page.",
        },
        { status: 403 }
      );
    }

    if (parsed.data.portal === "CUSTOMER" && user.role === "ADMIN") {
      return NextResponse.json(
        {
          error:
            "Administrator accounts must sign in through the Admin Login portal.",
        },
        { status: 403 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    await setSessionCookie(token);

    if (user.role === "ADMIN") {
      await writeAuditLog({
        actorUserId: user.id,
        actorEmail: user.email,
        action: "ADMIN_LOGIN",
        entityType: "User",
        entityId: user.id,
        request,
      });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        companyName: user.companyName,
        gstin: user.gstin,
        emailVerified: Boolean(user.emailVerifiedAt),
      },
    });
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
