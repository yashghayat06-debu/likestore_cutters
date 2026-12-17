import nodemailer from "nodemailer";

export interface EmailSendResult {
  sent: boolean;
  configured: boolean;
  provider: "resend" | "smtp" | "none";
  error?: string;
}

export function getEmailProviderStatus(): {
  configured: boolean;
  provider: "resend" | "smtp" | "none";
  from: string;
} {
  const from =
    process.env.EMAIL_FROM?.trim() || "Likedesign Cutters <no-reply@likestorecutters.in>";
  if (process.env.RESEND_API_KEY?.trim()) {
    return { configured: true, provider: "resend", from };
  }
  if (
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  ) {
    return { configured: true, provider: "smtp", from };
  }
  return { configured: false, provider: "none", from };
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  const status = getEmailProviderStatus();

  if (!status.configured) {
    console.info(
      `[EMAIL_NOT_CONFIGURED] To: ${params.to} | Subject: ${params.subject}\n${params.text}`
    );
    return { sent: false, configured: false, provider: "none" };
  }

  if (status.provider === "resend") {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: status.from,
          to: [params.to],
          subject: params.subject,
          html: params.html,
          text: params.text,
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        return {
          sent: false,
          configured: true,
          provider: "resend",
          error: `Resend HTTP ${res.status}: ${body}`,
        };
      }
      return { sent: true, configured: true, provider: "resend" };
    } catch (err) {
      return {
        sent: false,
        configured: true,
        provider: "resend",
        error: err instanceof Error ? err.message : "Resend delivery failed",
      };
    }
  }

  try {
    const port = Number.parseInt(process.env.SMTP_PORT ?? "587", 10) || 587;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!.trim(),
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER!.trim(),
        pass: process.env.SMTP_PASS!.trim(),
      },
    });
    await transporter.sendMail({
      from: status.from,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });
    return { sent: true, configured: true, provider: "smtp" };
  } catch (err) {
    return {
      sent: false,
      configured: true,
      provider: "smtp",
      error: err instanceof Error ? err.message : "SMTP delivery failed",
    };
  }
}

export async function sendVerificationEmail(
  to: string,
  name: string,
  verifyUrl: string
): Promise<EmailSendResult> {
  return sendTransactionalEmail({
    to,
    subject: "Verify your Likedesign Cutters email address",
    text: `Hello ${name},\n\nVerify your Likedesign Cutters account email by visiting:\n${verifyUrl}\n\nThis link expires in 24 hours.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px;">
      <h2 style="margin:0 0 12px;color:#111827;">Verify your email address</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.6;">Hello ${name}, thank you for registering with <strong>Likedesign Cutters</strong>. Confirm your email address below:</p>
      <p style="margin:24px 0;"><a href="${verifyUrl}" style="background:#FFD400;color:#111827;font-weight:700;padding:12px 20px;border-radius:6px;text-decoration:none;">Verify Email Address</a></p>
      <p style="color:#6b7280;font-size:12px;">Or copy this URL: ${verifyUrl}</p>
    </div>`,
  });
}

export async function sendPasswordResetEmail(
  to: string,
  name: string,
  resetUrl: string
): Promise<EmailSendResult> {
  return sendTransactionalEmail({
    to,
    subject: "Reset your Likedesign Cutters password",
    text: `Hello ${name},\n\nReset your Likedesign Cutters password by visiting:\n${resetUrl}\n\nThis link expires in 30 minutes. If you did not request a reset, ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px;">
      <h2 style="margin:0 0 12px;color:#111827;">Password Reset Request</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.6;">Hello ${name}, click below to reset your <strong>Likedesign Cutters</strong> password. This link expires in 30 minutes.</p>
      <p style="margin:24px 0;"><a href="${resetUrl}" style="background:#111827;color:#FFD400;font-weight:700;padding:12px 20px;border-radius:6px;text-decoration:none;">Reset Password</a></p>
      <p style="color:#6b7280;font-size:12px;">If you did not request this, you can safely ignore this email.</p>
    </div>`,
  });
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalFormatted: string;
  paymentMethod: string;
  paymentStatus: string;
  invoiceUrl: string;
}): Promise<EmailSendResult> {
  return sendTransactionalEmail({
    to: params.to,
    subject: `Order Confirmed ${params.orderNumber} — Likedesign Cutters`,
    text: `Hello ${params.customerName},\n\nYour Likedesign Cutters order ${params.orderNumber} is confirmed.\nTotal: ${params.totalFormatted}\nPayment: ${params.paymentMethod} (${params.paymentStatus})\n\nGST Invoice: ${params.invoiceUrl}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px;">
      <h2 style="margin:0 0 12px;color:#111827;">Order Confirmed: ${params.orderNumber}</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.6;">Hello ${params.customerName}, thank you for ordering industrial CNC tooling from <strong>Likedesign Cutters</strong>.</p>
      <p style="font-size:14px;color:#111827;"><strong>Order Total:</strong> ${params.totalFormatted}<br/><strong>Payment:</strong> ${params.paymentMethod} (${params.paymentStatus})</p>
      <p style="margin:24px 0;"><a href="${params.invoiceUrl}" style="background:#FFD400;color:#111827;font-weight:700;padding:12px 20px;border-radius:6px;text-decoration:none;">View Order &amp; GST Invoice</a></p>
    </div>`,
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendOrderPaymentPendingEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalFormatted: string;
  paymentReference: string;
  orderUrl: string;
}): Promise<EmailSendResult> {
  const safeName = escapeHtml(params.customerName);
  const safeOrderNo = escapeHtml(params.orderNumber);
  const safeRef = escapeHtml(params.paymentReference);
  return sendTransactionalEmail({
    to: params.to,
    subject: `Payment Verification Pending ${params.orderNumber} — Likedesign Cutters`,
    text: `Hello ${params.customerName},\n\nWe received your order request ${params.orderNumber} (${params.totalFormatted}) with payment reference ${params.paymentReference}.\n\nYour order is currently PENDING PAYMENT VERIFICATION and will be confirmed once our billing team verifies the Razorpay.me receipt.\n\nCheck status: ${params.orderUrl}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px;">
      <h2 style="margin:0 0 12px;color:#92400E;">Payment Verification Pending: ${safeOrderNo}</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.6;">Hello ${safeName}, we received your order request with payment reference <strong>${safeRef}</strong>.</p>
      <p style="font-size:14px;color:#111827;"><strong>Order Total:</strong> ${escapeHtml(params.totalFormatted)}<br/><strong>Status:</strong> Awaiting Payment Verification (Not Confirmed Yet)</p>
      <p style="color:#4b5563;font-size:13px;line-height:1.5;">Your order will be confirmed as soon as our billing team verifies receipt of your Razorpay.me payment.</p>
      <p style="margin:24px 0;"><a href="${params.orderUrl}" style="background:#0F2942;color:#FFFFFF;font-weight:700;padding:12px 20px;border-radius:6px;text-decoration:none;">View Order Status</a></p>
    </div>`,
  });
}
