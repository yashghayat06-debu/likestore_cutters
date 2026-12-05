# Jaibros | HMRPL Industrial CNC & Tooling Storefront

Production-grade B2B/B2C e-commerce platform for CNC carbide inserts, ER collets, BT40 tool holders, solid carbide cutters, metrology instruments, and industrial lubricants with Indian GST compliance and an operations portal.

## Tech Stack
- **Framework:** Next.js 16 (App Router, React 19, TypeScript strict mode)
- **UI & Styling:** Tailwind CSS v4, shadcn/ui primitives, Lucide React
- **Database & ORM:** Prisma ORM (`sqlite` locally; PostgreSQL-compatible relational schema)
- **State & Validation:** Zustand (persisted cart drawer), Zod, Jose JWT (`jaibros_session` HTTP-only cookies), `bcryptjs`

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

3. **Initialize Prisma database & seed industrial catalog:**
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```
   *(Or `npx prisma db push && npm run db:seed` for quick local SQLite sync.)*

4. **Start development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000). *(Note: runs on the next available port such as `3001` if port `3000` is already bound.)*

### Seeded Demo Accounts & Coupon
- **Admin Operations (`/admin`):** `admin@jaibrosclone.com` / `Admin@123`
- **Customer Account (`/account`):** `rajesh.sharma@precisioncnc.in` / `Customer@123` (or Mobile OTP `+91-9811000002`)
- **Promo Code:** `FIRST100` (₹ 100.00 off on first order, min subtotal ₹ 500.00)
- **Sample Orders:** `#HMR1001` (`SHIPPED`, AWB `BD884210994IN`) and `#HMR1002` (`CONFIRMED`, inter-state IGST)

## Verification Commands
```bash
npm run typecheck
npm run lint
npx tsx scripts/verify-db.ts
npm run build
```

## Deploying to Vercel + PostgreSQL

1. **Provision PostgreSQL** (Vercel Postgres, Neon, Supabase, or RDS) and copy the connection string (`DATABASE_URL`).
2. **Switch Prisma datasource provider** in `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. **Configure Vercel Environment Variables:**
   Set all variables documented in `.env.example` (`DATABASE_URL`, `AUTH_SECRET`, `STORE_STATE`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_BASE_URL`).
4. **Run migrations & seed against production PostgreSQL:**
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run db:seed
   ```
5. **Deploy:**
   Connect the repository in Vercel or run `vercel --prod` with build command `npx prisma generate && npm run build`.
