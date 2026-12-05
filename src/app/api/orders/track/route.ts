import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { orderTrackQuerySchema } from "@/lib/validators";

const getTrackSchema = z.object({
  orderNumber: z.string().trim().optional(),
  contact: z.string().trim().optional(),
  awb: z.string().trim().optional(),
});

const DEMO_ORDER_NUMBERS = new Set(["#HMR1001", "#HMR1002"]);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = getTrackSchema.safeParse({
      orderNumber: searchParams.get("orderNumber") ?? undefined,
      contact: searchParams.get("contact") ?? undefined,
      awb: searchParams.get("awb") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid tracking parameters" },
        { status: 400 }
      );
    }

    const { orderNumber, contact, awb } = parsed.data;

    // Lookup by AWB Tracking Number
    if (awb && awb.length > 0) {
      const normalizedAwb = awb.trim().toUpperCase();
      const orderByAwb = await prisma.order.findFirst({
        where: { awbNumber: normalizedAwb },
        include: { items: true },
      });
      if (!orderByAwb) {
        return NextResponse.json(
          { error: `No shipment found with AWB Tracking ID "${normalizedAwb}".` },
          { status: 404 }
        );
      }
      return NextResponse.json({ order: orderByAwb });
    }

    // Lookup by Order ID
    if (!orderNumber || orderNumber.length === 0) {
      return NextResponse.json(
        {
          error:
            "Please add # before Order ID (e.g., #HMR1001) or enter your AWB Tracking Number.",
        },
        { status: 400 }
      );
    }

    const upperOrder = orderNumber.trim().toUpperCase();
    if (!/^#HMR[0-9]{4,}$/.test(upperOrder)) {
      return NextResponse.json(
        {
          error:
            "Please add # before Order ID (e.g., #HMR1001) when tracking by Order ID.",
        },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber: upperOrder },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: `Order ${upperOrder} was not found.` },
        { status: 404 }
      );
    }

    const session = await getSession();
    const isOwner = Boolean(
      session && (session.role === "ADMIN" || order.userId === session.userId)
    );
    const isDemoOrder = DEMO_ORDER_NUMBERS.has(order.orderNumber);
    const trimmedContact = contact?.trim().toLowerCase() ?? "";

    if (trimmedContact) {
      const matchesEmail = order.customerEmail.toLowerCase() === trimmedContact;
      const cleanDigits = trimmedContact.replace(/\D/g, "");
      const matchesPhone =
        cleanDigits.length >= 6 &&
        order.customerPhone.replace(/\D/g, "").endsWith(cleanDigits);

      if (!matchesEmail && !matchesPhone && !isOwner) {
        return NextResponse.json(
          { error: "Contact email or phone does not match this order." },
          { status: 403 }
        );
      }
    } else if (!isDemoOrder && !isOwner) {
      return NextResponse.json(
        {
          error:
            "Enter the registered email or mobile number associated with this order.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "Unable to process order tracking request." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = orderTrackQuerySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid order tracking query",
        },
        { status: 400 }
      );
    }

    const normalizedOrderNumber = parsed.data.orderNumber.startsWith("#")
      ? parsed.data.orderNumber
      : `#${parsed.data.orderNumber}`;
    const contact = parsed.data.contact.trim().toLowerCase();

    const order = await prisma.order.findUnique({
      where: { orderNumber: normalizedOrderNumber },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: `Order ${normalizedOrderNumber} was not found.` },
        { status: 404 }
      );
    }

    const matchesEmail = order.customerEmail.toLowerCase() === contact;
    const cleanDigits = contact.replace(/\D/g, "");
    const matchesPhone =
      cleanDigits.length >= 6 &&
      order.customerPhone.replace(/\D/g, "").endsWith(cleanDigits);

    if (!matchesEmail && !matchesPhone) {
      return NextResponse.json(
        { error: "Contact email or phone does not match this order." },
        { status: 403 }
      );
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "Unable to process order tracking request." },
      { status: 500 }
    );
  }
}
