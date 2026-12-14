import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getBaseUrl } from "@/lib/url";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/session-token";

export {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
};

export async function hashPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, 12);
}

export async function verifyPassword(
  plainText: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plainText, hash);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const activeUser = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, role: true, isActive: true, name: true, email: true },
  });

  if (!activeUser || !activeUser.isActive) {
    return null;
  }

  return {
    ...payload,
    role: activeUser.role,
    name: activeUser.name,
    email: activeUser.email,
  };
}

export async function requireAdminPage(
  redirectPath = "/admin"
): Promise<SessionPayload> {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    redirect(`/admin/login?redirect=${encodeURIComponent(redirectPath)}`);
  }
  return session;
}

export async function requireAdminApi(): Promise<
  | { session: SessionPayload; error?: undefined }
  | { session?: undefined; error: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (session.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        { error: "Forbidden: Admin role required" },
        { status: 403 }
      ),
    };
  }
  return { session };
}

export async function requireCustomerApi(): Promise<
  | { session: SessionPayload; error?: undefined }
  | { session?: undefined; error: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  return { session };
}

async function shouldUseSecureCookie(): Promise<boolean> {
  const headerStore = await headers();
  const forwardedProto = headerStore
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) {
    return forwardedProto === "https";
  }

  const origin = headerStore.get("origin");
  if (origin) {
    return origin.startsWith("https://");
  }

  const referer = headerStore.get("referer");
  if (referer) {
    return referer.startsWith("https://");
  }

  return getBaseUrl().startsWith("https://");
}

export async function setSessionCookie(token: string): Promise<void> {
  const [cookieStore, secure] = await Promise.all([
    cookies(),
    shouldUseSecureCookie(),
  ]);
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const [cookieStore, secure] = await Promise.all([
    cookies(),
    shouldUseSecureCookie(),
  ]);
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
}

export function normalizeIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}
