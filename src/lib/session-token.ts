import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import type { UserRole } from "@prisma/client";

export const SESSION_COOKIE_NAME = "jaibros_session";

export interface SessionPayload extends JWTPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ??
    "jaibros-hmrpl-industrial-tooling-dev-secret-key-2026";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  payload: Omit<SessionPayload, "iat" | "exp">
): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId === "string" &&
      typeof payload.email === "string" &&
      typeof payload.name === "string" &&
      (payload.role === "CUSTOMER" || payload.role === "ADMIN")
    ) {
      return payload as SessionPayload;
    }
    return null;
  } catch {
    return null;
  }
}
