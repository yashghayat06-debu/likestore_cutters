import { prisma } from "@/lib/prisma";
import { normalizeIndianPhone } from "@/lib/auth";
import {
  sendOrderConfirmationEmail,
  sendOrderPaymentPendingEmail,
} from "@/lib/email";
import { formatINR } from "@/lib/format";
import { formatPaymentMethodLabel } from "@/lib/payment-constants";
import { calculateOrderGstSummary, roundINR, type OrderGstSummary } from "@/lib/gst";
import { getShippingConfig, getSiteContentConfig } from "@/lib/store-settings";
import { getBaseUrl } from "@/lib/url";

export class OrderServiceError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export interface OrderDraftLine {
  productId: string;
  variantId: string;
  titleSnapshot: string;
  variantSnapshot: string;
  skuSnapshot: string;
  hsnSnapshot: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  gstRate: number;
}

export interface ValidatedOrderDraft {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddressJson: string;
  companyName: string | null;
  gstin: string | null;
  couponCode: string | null;
  gstSummary: OrderGstSummary;
  lineSnapshots: OrderDraftLine[];
}

export async function validateAndBuildOrderDraft(params: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName?: string;
  gstin?: string;
  claimGstCredit?: boolean;
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{ variantId: string; quantity: number }>;
  couponCode?: string;
  sessionUserId?: string | null;
}): Promise<ValidatedOrderDraft> {
  if (params.claimGstCredit && !params.gstin) {
    throw new OrderServiceError(
      400,
      "Enter a valid 15-character Indian GSTIN to claim GST Input Credit."
    );
  }

  const customerEmail = params.customerEmail.toLowerCase();
  const customerPhone = normalizeIndianPhone(params.customerPhone);
  const shippingPhone = normalizeIndianPhone(params.shippingAddress.phone);

  const variantIds = Array.from(new Set(params.items.map((item) => item.variantId)));
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: {
      product: {
        select: { id: true, title: true, hsnCode: true, gstRate: true },
      },
    },
  });
  const variantMap = new Map(variants.map((v) => [v.id, v]));

  const consolidatedItems = new Map<string, number>();
  for (const reqItem of params.items) {
    consolidatedItems.set(
      reqItem.variantId,
      (consolidatedItems.get(reqItem.variantId) ?? 0) + reqItem.quantity
    );
  }

  const lineSnapshots: OrderDraftLine[] = [];
  for (const [variantId, quantity] of consolidatedItems.entries()) {
    const variant = variantMap.get(variantId);
    if (!variant) {
      throw new OrderServiceError(
        404,
        `Requested tool variant (${variantId}) no longer exists.`
      );
    }
    if (variant.stockQty < quantity) {
      throw new OrderServiceError(
        409,
        `Insufficient stock for ${variant.product.title} (${variant.optionValue} / ${variant.sku}). Available: ${variant.stockQty}.`
      );
    }

    const lineTotal = roundINR(variant.price * quantity);
    lineSnapshots.push({
      productId: variant.product.id,
      variantId: variant.id,
      titleSnapshot: variant.product.title,
      variantSnapshot: variant.optionValue,
      skuSnapshot: variant.sku,
      hsnSnapshot: variant.product.hsnCode,
      unitPrice: variant.price,
      quantity,
      lineTotal,
      gstRate: variant.product.gstRate,
    });
  }

  const rawSubtotal = roundINR(
    lineSnapshots.reduce((sum, item) => sum + item.lineTotal, 0)
  );

  let discountAmount = 0;
  let appliedCouponCode: string | null = null;
  if (params.couponCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: params.couponCode.toUpperCase() },
    });
    if (!coupon || !coupon.isActive) {
      throw new OrderServiceError(
        400,
        `Coupon code ${params.couponCode} is invalid or inactive.`
      );
    }
    if (rawSubtotal < coupon.minOrderValue) {
      throw new OrderServiceError(
        400,
        `Coupon ${coupon.code} requires minimum subtotal of ${formatINR(coupon.minOrderValue)}.`
      );
    }
    if (coupon.isFirstOrderOnly) {
      const priorOrders = await prisma.order.count({
        where: {
          OR: [
            ...(params.sessionUserId ? [{ userId: params.sessionUserId }] : []),
            { customerEmail },
            { customerPhone },
          ],
          fulfillmentStatus: { notIn: ["CANCELLED", "PENDING_PAYMENT"] },
          paymentStatus: { not: "FAILED" },
        },
      });
      if (priorOrders > 0) {
        throw new OrderServiceError(
          400,
          `Coupon ${coupon.code} is valid on first orders only.`
        );
      }
    }
    const computedDiscount =
      coupon.discountType === "FLAT"
        ? coupon.value
        : (rawSubtotal * coupon.value) / 100;
    discountAmount = roundINR(Math.min(computedDiscount, rawSubtotal));
    appliedCouponCode = coupon.code;
  }

  const [shippingConfig, siteContent] = await Promise.all([
    getShippingConfig(),
    getSiteContentConfig(),
  ]);
  const gstSummary = calculateOrderGstSummary({
    items: lineSnapshots.map((l) => ({
      unitPrice: l.unitPrice,
      quantity: l.quantity,
      gstRate: l.gstRate,
    })),
    discountAmount,
    shippingState: params.shippingAddress.state,
    storeState: siteContent.warehouseState,
    shippingConfig,
  });

  return {
    customerName: params.customerName,
    customerEmail,
    customerPhone,
    shippingAddressJson: JSON.stringify({
      ...params.shippingAddress,
      phone: shippingPhone,
    }),
    companyName: params.companyName || null,
    gstin: params.gstin ?? null,
    couponCode: appliedCouponCode,
    gstSummary,
    lineSnapshots,
  };
}

export async function generateNextOrderNumber(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]
): Promise<string> {
  const existingOrders = await tx.order.findMany({
    select: { orderNumber: true },
  });
  let maxNum = 1000;
  for (const row of existingOrders) {
    const match = /^#?(?:LSC|HMR)([0-9]+)$/i.exec(row.orderNumber);
    if (match) {
      const parsedNum = Number.parseInt(match[1], 10);
      if (parsedNum > maxNum) maxNum = parsedNum;
    }
  }
  return `#LSC${maxNum + 1}`;
}

export async function clearUserDbCart(userId: string | null | undefined) {
  if (!userId) return;
  try {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      await prisma.cart.update({
        where: { id: cart.id },
        data: { couponCode: null },
      });
    }
  } catch (err) {
    console.error("Clear DB cart error:", err);
  }
}

export async function notifyOrderConfirmed(order: {
  customerEmail: string;
  customerName: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
}) {
  if (order.customerEmail.endsWith("@otp.likestorecutters.local")) return;
  const baseUrl = getBaseUrl();
  const invoiceUrl = `${baseUrl}/orders/${encodeURIComponent(order.orderNumber)}/invoice`;
  await sendOrderConfirmationEmail({
    to: order.customerEmail,
    customerName: order.customerName,
    orderNumber: order.orderNumber,
    totalFormatted: formatINR(order.totalAmount),
    paymentMethod: formatPaymentMethodLabel(order.paymentMethod),
    paymentStatus: order.paymentStatus,
    invoiceUrl,
  });
}

export async function notifyOrderPaymentPending(order: {
  customerEmail: string;
  customerName: string;
  orderNumber: string;
  totalAmount: number;
  paymentReference: string;
}) {
  if (order.customerEmail.endsWith("@otp.likestorecutters.local")) return;
  const baseUrl = getBaseUrl();
  const orderUrl = `${baseUrl}/orders/${encodeURIComponent(order.orderNumber)}`;
  await sendOrderPaymentPendingEmail({
    to: order.customerEmail,
    customerName: order.customerName,
    orderNumber: order.orderNumber,
    totalFormatted: formatINR(order.totalAmount),
    paymentReference: order.paymentReference,
    orderUrl,
  });
}

/**
 * Idempotently creates or updates a confirmed PAID order once Razorpay payment is verified/captured.
 * Prefers finalizing a RazorpayCheckoutDraft (so unpaid Razorpay attempts never create Order records),
 * and falls back to legacy pre-created Orders matching razorpayOrderId.
 */
export async function markRazorpayOrderPaid(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string | null;
  method?: string | null;
  rawPayload?: unknown;
}) {
  const result = await prisma.$transaction(async (tx) => {
    const existingPaidTx = await tx.paymentTransaction.findUnique({
      where: { gatewayPaymentId: params.razorpayPaymentId },
      include: { order: { include: { items: true } } },
    });

    if (existingPaidTx && existingPaidTx.status === "CAPTURED") {
      return { order: existingPaidTx.order, alreadyProcessed: true };
    }

    const draftRow = await tx.razorpayCheckoutDraft.findUnique({
      where: { razorpayOrderId: params.razorpayOrderId },
    });

    if (draftRow) {
      if (draftRow.status === "COMPLETED" && draftRow.orderNumber) {
        const existingDraftOrder = await tx.order.findUnique({
          where: { orderNumber: draftRow.orderNumber },
          include: { items: true },
        });
        if (existingDraftOrder) {
          return { order: existingDraftOrder, alreadyProcessed: true };
        }
      }

      const existingByGateway = await tx.order.findUnique({
        where: { razorpayOrderId: params.razorpayOrderId },
        include: { items: true },
      });
      if (existingByGateway && existingByGateway.paymentStatus === "PAID") {
        return { order: existingByGateway, alreadyProcessed: true };
      }

      const draft = JSON.parse(draftRow.draftJson) as ValidatedOrderDraft;

      for (const line of draft.lineSnapshots) {
        const decResult = await tx.productVariant.updateMany({
          where: { id: line.variantId, stockQty: { gte: line.quantity } },
          data: { stockQty: { decrement: line.quantity } },
        });
        if (decResult.count !== 1) {
          throw new OrderServiceError(
            409,
            `Insufficient stock for ${line.skuSnapshot} during payment capture.`
          );
        }
      }

      const nextOrderNumber = await generateNextOrderNumber(tx);

      const createdOrder = await tx.order.create({
        data: {
          orderNumber: nextOrderNumber,
          userId: draftRow.userId,
          customerName: draft.customerName,
          customerEmail: draft.customerEmail,
          customerPhone: draft.customerPhone,
          shippingAddressJson: draft.shippingAddressJson,
          companyName: draft.companyName,
          gstin: draft.gstin,
          subtotal: draft.gstSummary.subtotal,
          discountAmount: draft.gstSummary.discountAmount,
          shippingFee: draft.gstSummary.shippingFee,
          cgstAmount: draft.gstSummary.cgstAmount,
          sgstAmount: draft.gstSummary.sgstAmount,
          igstAmount: draft.gstSummary.igstAmount,
          totalAmount: draft.gstSummary.grandTotal,
          paymentMethod: "RAZORPAY",
          paymentStatus: "PAID",
          fulfillmentStatus: "CONFIRMED",
          razorpayOrderId: params.razorpayOrderId,
          couponCode: draft.couponCode,
          items: {
            create: draft.lineSnapshots.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              titleSnapshot: item.titleSnapshot,
              variantSnapshot: item.variantSnapshot,
              skuSnapshot: item.skuSnapshot,
              hsnSnapshot: item.hsnSnapshot,
              unitPrice: item.unitPrice,
              quantity: item.quantity,
              lineTotal: item.lineTotal,
            })),
          },
          payments: {
            create: {
              provider: "RAZORPAY",
              gatewayOrderId: params.razorpayOrderId,
              gatewayPaymentId: params.razorpayPaymentId,
              gatewaySignature: params.razorpaySignature ?? null,
              method: params.method ?? null,
              amount: draft.gstSummary.grandTotal,
              currency: "INR",
              status: "CAPTURED",
              rawPayloadJson: params.rawPayload
                ? JSON.stringify(params.rawPayload)
                : null,
            },
          },
        },
        include: { items: true },
      });

      await tx.razorpayCheckoutDraft.update({
        where: { id: draftRow.id },
        data: {
          status: "COMPLETED",
          orderNumber: createdOrder.orderNumber,
          failureReason: null,
        },
      });

      return { order: createdOrder, alreadyProcessed: false };
    }

    const order = await tx.order.findUnique({
      where: { razorpayOrderId: params.razorpayOrderId },
      include: { items: true },
    });

    if (!order) {
      throw new OrderServiceError(
        404,
        `Order matching Razorpay Order ID ${params.razorpayOrderId} not found.`
      );
    }

    if (order.paymentStatus === "PAID") {
      return { order, alreadyProcessed: true };
    }

    // Atomically decrement stock once when payment is captured
    for (const item of order.items) {
      if (!item.variantId) continue;
      const decResult = await tx.productVariant.updateMany({
        where: { id: item.variantId, stockQty: { gte: item.quantity } },
        data: { stockQty: { decrement: item.quantity } },
      });
      if (decResult.count !== 1) {
        throw new OrderServiceError(
          409,
          `Insufficient stock for ${item.skuSnapshot} during payment capture.`
        );
      }
    }

    const updatedOrder = await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        fulfillmentStatus: "CONFIRMED",
      },
      include: { items: true },
    });

    const existingGatewayOrderTx = await tx.paymentTransaction.findFirst({
      where: { orderId: order.id, gatewayOrderId: params.razorpayOrderId },
    });

    if (existingGatewayOrderTx) {
      await tx.paymentTransaction.update({
        where: { id: existingGatewayOrderTx.id },
        data: {
          gatewayPaymentId: params.razorpayPaymentId,
          gatewaySignature: params.razorpaySignature ?? existingGatewayOrderTx.gatewaySignature,
          method: params.method ?? existingGatewayOrderTx.method,
          status: "CAPTURED",
          rawPayloadJson: params.rawPayload
            ? JSON.stringify(params.rawPayload)
            : existingGatewayOrderTx.rawPayloadJson,
        },
      });
    } else {
      await tx.paymentTransaction.create({
        data: {
          orderId: order.id,
          provider: "RAZORPAY",
          gatewayOrderId: params.razorpayOrderId,
          gatewayPaymentId: params.razorpayPaymentId,
          gatewaySignature: params.razorpaySignature ?? null,
          method: params.method ?? null,
          amount: order.totalAmount,
          currency: "INR",
          status: "CAPTURED",
          rawPayloadJson: params.rawPayload
            ? JSON.stringify(params.rawPayload)
            : null,
        },
      });
    }

    return { order: updatedOrder, alreadyProcessed: false };
  });

  if (!result.alreadyProcessed) {
    await clearUserDbCart(result.order.userId);
    await notifyOrderConfirmed(result.order);
  }

  return result;
}
