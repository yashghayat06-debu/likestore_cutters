import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { checkRateLimit, getRequestIp } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/security";
import { getSiteContentConfig } from "@/lib/store-settings";
import { orderPaymentReferenceSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getRequestIp(request);
  const rl = checkRateLimit(`order:payref:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const { orderNumber } = await context.params;
    const decodedOrderNumber = decodeURIComponent(orderNumber).trim().toUpperCase();

    const body = (await request.json()) as unknown;
    const parsed = orderPaymentReferenceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid payment reference",
        },
        { status: 400 }
      );
    }

    const [session, siteContent, order] = await Promise.all([
      getSession(),
      getSiteContentConfig(),
      prisma.order.findUnique({
        where: { orderNumber: decodedOrderNumber },
        include: {
          payments: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      }),
    ]);

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const isAdmin = session?.role === "ADMIN";
    const isSignedInOwner = Boolean(
      session?.userId && order.userId === session.userId
    );
    const emailMatches = Boolean(
      parsed.data.customerEmail &&
        order.customerEmail.toLowerCase() ===
          parsed.data.customerEmail.toLowerCase()
    );

    if (!isAdmin && !isSignedInOwner && !emailMatches) {
      return NextResponse.json(
        {
          error:
            "Enter the billing email used on this order to link your Razorpay payment reference.",
        },
        { status: 403 }
      );
    }

    if (order.paymentStatus === "PAID") {
      return NextResponse.json(
        { error: "This order is already marked as PAID." },
        { status: 409 }
      );
    }

    const cleanRef = parsed.data.paymentReference.trim();
    const latestTx = order.payments[0];
    const paymentLinkUrl = siteContent.razorpayPaymentLink;

    if (latestTx && latestTx.provider === "RAZORPAY_LINK") {
      await prisma.paymentTransaction.update({
        where: { id: latestTx.id },
        data: {
          gatewayOrderId: paymentLinkUrl,
          gatewayPaymentId: cleanRef,
          status: "AUTHORIZED",
          rawPayloadJson: JSON.stringify({
            paymentLink: paymentLinkUrl,
            paymentReference: cleanRef,
            updatedAt: new Date().toISOString(),
            source: "razorpay_me_portal",
          }),
        },
      });
    } else {
      await prisma.paymentTransaction.create({
        data: {
          orderId: order.id,
          provider: "RAZORPAY_LINK",
          gatewayOrderId: paymentLinkUrl,
          gatewayPaymentId: cleanRef,
          method: "razorpay_me",
          amount: order.totalAmount,
          currency: "INR",
          status: "AUTHORIZED",
          rawPayloadJson: JSON.stringify({
            paymentLink: paymentLinkUrl,
            paymentReference: cleanRef,
            submittedAt: new Date().toISOString(),
            source: "razorpay_me_portal",
          }),
        },
      });
    }

    return NextResponse.json({
      ok: true,
      orderNumber: order.orderNumber,
      paymentReference: cleanRef,
      message:
        "Payment reference submitted! Your order will be confirmed once our billing team verifies the payment.",
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error:
            "This Razorpay Payment ID or UTR is already associated with another order.",
        },
        { status: 409 }
      );
    }
    console.error("Payment reference submit error:", err);
    return NextResponse.json(
      { error: "Unable to save payment reference right now." },
      { status: 500 }
    );
  }
}
