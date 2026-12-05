# AGENTS.md — Jaibros Industrial CNC & Tooling Storefront

This file defines non-negotiable architectural, domain, visual, and code-quality invariants for all development sessions on this repository.

---

## 1. Tech Stack & Architecture
- **Framework**: Next.js (App Router, `src/` directory, React Server Components by default, `'use client'` only where browser interactivity is required).
- **Language**: TypeScript in `strict` mode (`"strict": true` in `tsconfig.json`). Zero `any` leaks and zero `@ts-ignore` / `@ts-expect-error`.
- **Styling**: Tailwind CSS with `shadcn/ui` components (`src/components/ui/`) and `lucide-react` icons.
- **Database & ORM**: Prisma ORM with SQLite (`DATABASE_URL="file:./dev.db"`) for local development, using a PostgreSQL-compatible relational schema (`prisma/schema.prisma`) — avoid SQLite-only column types or raw SQL dialects that break PostgreSQL compatibility. Store structured JSON fields in `String` / `Json` cleanly via typed helpers if using SQLite string columns, or keep schema clean and portable.
- **Client State**: `zustand` for persistent shopping cart state, drawer visibility, and coupon/shipping preview state.
- **Validation**: `zod` for all API route bodies, query parameters, server actions, and form inputs.
- **Authentication & Sessions**: Auth.js / JWT session handling (`CUSTOMER` and `ADMIN` roles) with password hashing (`bcryptjs` or Node `crypto.scrypt`), OTP login/verification flow (`OtpCode` model), and HTTP-only session cookies.
- **Windows Shell Note**: If PowerShell blocks `npm`/`npx` scripts (`npm.ps1`), invoke `npm.cmd` and `npx.cmd` in terminal commands.

---

## 2. Locale, Currency & GST Rules
- **Currency Formatting**: All prices must be displayed in Indian Rupees formatted in `en-IN` locale, e.g. `₹ 4,825.00` (with space after `₹` and two decimal places, using `Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })` prefixed with `₹ `).
- **GST Tax Calculation**:
  - Standard GST rate is **18%** (stored per product in `gstRate`, default `18`).
  - Optional customer B2B **GSTIN** support (15-character Indian GSTIN validation via Zod regex) and `companyName` on `User`, `Order`, and `WholesaleInquiry`.
  - Split GST cleanly into `cgstAmount` (9%) + `sgstAmount` (9%) for intra-state orders or `igstAmount` (18%) for inter-state orders.
- **Order Number Format**: Sequential unique order numbers formatted `#HMR1001`, `#HMR1002`, etc.

---

## 3. Exact Tiered Shipping Rule
Shipping fee calculation must strictly follow this deterministic tiering based on order subtotal (in ₹):
- **Subtotal `<= ₹500.00`** (`<= 500`): `₹100.00` — **Standard Shipping**
- **Subtotal `> ₹500.00` and `<= ₹2,000.00`**: `₹50.00` — **Standard Shipping**
- **Subtotal `> ₹2,000.00`**: `₹0.00` — **Free Expedited Shipping**

Never diverge from these thresholds across cart drawer, checkout calculation, or server-side order creation APIs.

---

## 4. Brand & Visual Identity
- **Storefront Aesthetic**: Clean industrial B2B/B2C catalog storefront inspired by https://www.jaibros.com/.
- **Color Palette**:
  - Canvas background: Crisp White (`#FFFFFF`) and subtle neutral surface (`#F9FAFB`).
  - Borders: Crisp light-gray (`#E5E7EB`).
  - Primary Typography: Dark charcoal (`#111827`) with muted slate (`#4B5563` / `#6B7280`) for secondary specs and SKUs.
  - Primary Actions: Industrial steel-blue / dark-navy (`#0F2942` / `#1E3A5F` hover `#16324F`).
  - Status Badges:
    - **"New arrival"**: Amber badge (`#FEF3C7` background, `#92400E` text, `#F59E0B` border/accent).
    - **"Sold out"**: Red badge (`#FEE2E2` background, `#991B1B` text, `#EF4444` border/accent).
- **Layout & Density**: High information density without clutter — clear tabular specs, visible HSN/SKU codes, crisp product thumbnails, mega-menu category navigation, and B2B trust cues (GST Invoice, Bulk Quote, Pan-India Dispatch).

---

## 5. Product Card Invariant
**Every** product card across grids, search results, carousels, and category pages MUST display:
1. **Product Image** (clean white-background industrial photo or crisp rendered asset from `/public/images/tools/` — **NEVER** a blank gray placeholder box).
2. **Stock / Arrival Badge**: `"Sold out"` if all variants have `stockQty <= 0` (or active selected variant is out of stock), or `"New arrival"` if `isNewArrival === true` (and show both or prioritize Stock status clearly).
3. **Brand / Vendor Label**: Exact formatted vendor label (e.g., `"Tabikut | HMRPL"`, `"Mars-Tech | HMRPL"`).
4. **Product Title**: Clear industrial nomenclature with ISO/DIN designations.
5. **Star Rating**: Rendered only if `reviewCount > 0` (stars + numeric rating + review count).
6. **Price in ₹**: Formatted in `en-IN` (`₹ 4,825.00`), plus optional strikethrough MRP if `mrp > price`.
7. **Contextual Primary CTA**:
   - `"Add to cart"` for single-variant products (dispatches directly to cart if in stock; disabled if sold out).
   - `"Choose options"` for multi-variant products (links to PDP or opens quick-variant selector).
8. **"View details" Link**: Explicit navigation link to `/products/[slug]`.

---

## 6. Code Quality & Verification Rules
- **No Placeholder Gray Boxes**: Never render empty gray divs/boxes for missing product or category images. Every seeded product and category must resolve to a real image asset under `/public/images/tools/` or `/public/images/banners/`.
- **Strict Zod Validation**: Validate all incoming request payloads, URL params, form submissions, and environment/config assumptions with Zod schemas.
- **Typecheck Gate**: Run `npx tsc --noEmit` (or `npx.cmd tsc --noEmit` on Windows) after finishing every implementation phase and resolve all errors before moving forward.
- **Database Integrity**: Keep `prisma/schema.prisma` PostgreSQL-compatible, keep `prisma/seed.ts` idempotent, and verify seeded row counts after database changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
