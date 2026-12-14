import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRequestIp } from "@/lib/rate-limit";
import { getBaseUrl } from "@/lib/url";

export function generateSecureToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

/**
 * Validates Origin/Host on state-changing requests to mitigate CSRF when Origin is present.
 */
export function verifySameOrigin(request: Request): NextResponse | null {
  const origin = request.headers.get("origin");
  if (!origin) return null;

  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host");
  if (!host) return null;

  try {
    const originHost = new URL(origin).host;
    if (originHost === host) return null;
    if (new URL(getBaseUrl()).host === originHost) return null;
  } catch {
    // fall through to 403
  }

  return NextResponse.json(
    { error: "Cross-origin request blocked" },
    { status: 403 }
  );
}

export async function writeAuditLog(params: {
  actorUserId?: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  request?: Request;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorUserId: params.actorUserId ?? null,
        actorEmail: params.actorEmail,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        detailsJson: params.details ? JSON.stringify(params.details) : null,
        ipAddress: params.request ? getRequestIp(params.request) : null,
      },
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}
