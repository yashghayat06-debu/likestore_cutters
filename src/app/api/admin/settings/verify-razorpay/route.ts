import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getRazorpayClient, getRazorpayConfig } from "@/lib/razorpay";
import { verifySameOrigin, writeAuditLog } from "@/lib/security";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const cfg = getRazorpayConfig();
  const client = getRazorpayClient();
  if (!cfg.isConfigured || !client) {
    return NextResponse.json(
      {
        ok: false,
        mode: "unconfigured",
        error:
          "RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are missing or invalid in .env. Add valid rzp_test_ or rzp_live_ credentials and restart the server.",
      },
      { status: 503 }
    );
  }

  try {
    await client.orders.all({ count: 1 });

    await writeAuditLog({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "RAZORPAY_HEALTH_CHECK",
      entityType: "Integration",
      entityId: "razorpay",
      details: { mode: cfg.mode, maskedKeyId: cfg.maskedKeyId },
      request,
    });

    return NextResponse.json({
      ok: true,
      mode: cfg.mode,
      maskedKeyId: cfg.maskedKeyId,
      webhookConfigured: Boolean(cfg.webhookSecret),
      message: `Connected cleanly to Razorpay (${cfg.mode.toUpperCase()} mode, key ${cfg.maskedKeyId}).`,
    });
  } catch (err) {
    const desc =
      err &&
      typeof err === "object" &&
      "error" in err &&
      err.error &&
      typeof err.error === "object" &&
      "description" in err.error
        ? String(err.error.description)
        : "Razorpay API authentication failed. Verify your Key ID and Key Secret.";
    return NextResponse.json(
      { ok: false, mode: cfg.mode, error: desc },
      { status: 502 }
    );
  }
}
