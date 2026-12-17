# Likedesign Cutters — Production B2B & B2C Industrial CNC Storefront

A full-stack Next.js (App Router + TypeScript strict) industrial CNC & metalworking tooling e-commerce storefront with Prisma ORM, GST Tax Invoicing, real Customer & RBAC Admin portals, Razorpay gateway verification & webhooks, persistent server-side Cart & Wishlist, and automated storefront governance.

---

## Key Architecture & Features

- **Storefront Design & Catalog**:
  - Clean industrial aesthetic (`#FFFFFF` canvas, `#FFD400` primary CTA accents, `#FAF6E8` surface highlights, `#000000` footer) inspired by leading CNC tooling distributors.
  - Multi-level Shop mega-menu & Authorized OEM Brands directory (`Taparia`, `Insize`, `Tabikut`, `Mars-Tech`, `TurnMax`, `TurboCut`, etc.).
  - 18-category showcase, circular mobile/desktop category carousel, dynamic hero slideshow, faceted Collection/Search explorer (9 sort modes, Availability counts, Dual Price Slider, Grid/List view toggle, Technical Specification facets), and Product Detail Page with GST tax breakdown, downloadable PDF datasheets, Restock Notify Alerts (`POST /api/restock-alerts`), and review star histograms.
- **GST & Deterministic Tiered Shipping**:
  - Automatic `en-IN` INR formatting (`₹ 4,825.00`), 18% GST base/tax split, intra-state **CGST (9%) + SGST (9%)** vs inter-state **IGST (18%)**, and printable A4 Tax Invoices (`/orders/[orderNumber]/invoice`) with optional 15-character customer GSTIN.
  - Configurable tiered shipping (default: `<= ₹500` → `₹100.00`, `<= ₹2,000` → `₹50.00`, `> ₹2,000` → `₹0.00 Free Expedited Shipping`).
- **Real Authentication & Security**:
  - HTTP-only JWT sessions (`likestore_session`), bcrypt cost-12 password hashing, email/mobile sign-in, confirm-password validation, email verification tokens, password reset emails, change-password inside Account Dashboard, mobile OTP flow with in-memory rate limiting, and CSRF same-origin enforcement on state mutations.
- **Separate Admin Portal (`/admin`)**:
  - Protected via `src/proxy.ts` + server-side `requireAdminPage()` / `requireAdminApi()`. Zero hardcoded credentials in client code and zero public admin signup routes.
  - Includes KPI Overview, Product & Multi-Variant Manager, Categories & Brands Manager, Bulk CSV & PDF Datasheet Importer, Order Fulfillment & Razorpay/Manual Refund Engine, Payment Transaction Ledger, Customer Account Moderation, Coupons, Wholesale RFQs & Support Tickets, Dynamic Hero Banners & Shipping/Content Settings, and immutable `AuditLog` tracking.
- **Razorpay Gateway Integration**:
  - Official `razorpay` Node SDK (`orders.create`, `payments.fetch`, `payments.refund`), `https://checkout.razorpay.com/v1/checkout.js` frontend widget, server-side HMAC-SHA256 verification (`/api/payments/razorpay/verify`), failure recording (`/api/payments/razorpay/failed`), and idempotent webhook handling (`/api/webhooks/razorpay`). Online payments remain disabled (`503`) until real `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` credentials are configured.

---

## Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template and configure secrets
cp .env.example .env

# 3. Generate Prisma client, apply migrations, and seed industrial catalog
npx prisma generate
npx prisma migrate deploy
npx prisma db seed

# 4. Provision or rotate an Administrator account securely via CLI
npm run admin:create

# 5. Run development server
npm run dev
```

On Windows PowerShell, invoke `npm.cmd` / `npx.cmd` if script execution policies restrict `npm.ps1`.

---

## Production Deployment Checklist

1. **PostgreSQL Migration**:
   - Set `DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/likestore_cutters?sslmode=require"` in your production environment.
   - Update `provider = "postgresql"` in `prisma/schema.prisma` if deploying fresh migrations against PostgreSQL, run `npx prisma migrate deploy`, and run `npm run admin:create` with `ADMIN_BOOTSTRAP_EMAIL` & `ADMIN_BOOTSTRAP_PASSWORD` to create your production admin.
2. **Required Secrets**:
   - Set a strong random `AUTH_SECRET` (`>= 32` characters; production startup rejects fallback secrets).
   - Set `NEXT_PUBLIC_BASE_URL` to your canonical HTTPS domain (used for verification/reset links and origin checks).
3. **Razorpay Live / Test Onboarding**:
   - Configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
   - Register `https://<your-domain>/api/webhooks/razorpay` in the Razorpay Dashboard for `payment.captured`, `payment.failed`, and `refund.processed` events.
4. **Email & Cloud Storage**:
   - Configure either `RESEND_API_KEY` or `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` + `EMAIL_FROM` for verification, reset, and order confirmation emails.
   - Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for persistent serverless product image and PDF datasheet uploads.
5. **Quality Gates Before Deploying**:
   - `npm run typecheck` (`tsc --noEmit`)
   - `npm run lint`
   - `npm run build`
   - `npm run start`
