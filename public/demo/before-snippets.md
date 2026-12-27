# Plan: Member class booking + Razorpay payment page

## Context
FitZone (Pune, 3 branches) needs members to book group classes and pay for them. The repo currently holds only `README.md` (stack: Next.js App Router · TS · Tailwind · Postgres/Neon · Drizzle · Vercel, pnpm). No app, schema or docs exist yet, so this work scaffolds the app and builds the first feature.

Decisions (confirmed with user):
- Scaffold the app per README.
- Payments via **Razorpay** (INR, UPI/cards), test-mode keys in dev.
- Member identity via a **dev stub** (pick a seeded fake member → cookie). Real auth later.
- **Per-class price; pay to confirm.** Spot is held 10 min as `pending`; confirmed only after verified payment.

## 1. Scaffold
- `create-next-app` (TS, Tailwind, App Router, `src/`, ESLint), pnpm. Add `.nvmrc` (Node 22 LTS).
- Deps: `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit`, `razorpay`, `zod`, `vitest`.
- `package.json` scripts matching README table: `dev`, `build`, `test`, `lint`, `typecheck`, `db:generate`, `db:migrate`, `db:seed`.
- `drizzle.config.ts`, `.env.example` with `DATABASE_URL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`.
- Update README: remove "No code yet"/TODOs that are now resolved; drop links to docs that don't exist (or leave a single TODO).

## 2. Data model — `src/db/schema.ts`
- `branches` (id, name)
- `members` (id, name, phone, email) — fake seed data only
- `classes` (id, branchId, title, trainerName, startsAt, durationMin, capacity, pricePaise int)
- `bookings` (id, classId, memberId, status `pending|confirmed|cancelled|expired`, holdExpiresAt, createdAt); partial unique index on (classId, memberId) where status in (pending, confirmed)
- `payments` (id, bookingId, razorpayOrderId unique, razorpayPaymentId, amountPaise, status `created|paid|failed`, createdAt)
- Money stored as integer paise. Times stored UTC, displayed in `Asia/Kolkata`.
- `src/db/seed.ts`: 3 branches, ~10 members, a week of classes (₹300–₹600).

## 3. Server logic — `src/server/`
- `db.ts` — Drizzle client.
- `session.ts` — dev stub: read/write `memberId` cookie.
- `classes.ts` — `listUpcomingClasses(branchId?)` with spots left = capacity − (confirmed + unexpired pending).
- `bookings.ts`
  - `createHold(memberId, classId)`: in a transaction, `SELECT … FOR UPDATE` on the class row, count seats, reject if full/duplicate/past, insert `pending` booking with `holdExpiresAt = now+10min`.
  - `confirmBooking(orderId, paymentId)`: idempotent; marks payment `paid`, booking `confirmed`. If hold had expired but seat still free, confirm; if full, mark for refund (log + status `failed`, refund via Razorpay API).
  - Expired holds are simply excluded from seat counts (no cron needed); lazily set to `expired` when touched.
- `payments.ts` — Razorpay wrapper: `createOrder(amountPaise, receipt=bookingId)`, `verifyCheckoutSignature` (HMAC-SHA256 of `order_id|payment_id`), `verifyWebhookSignature`.

## 4. Routes — `src/app/`
- `/dev-login` — choose a seeded member (dev only, hidden in production).
- `/classes` — list upcoming classes, filter by branch, shows time, trainer, price, spots left; "Book" button.
- `/classes/[id]/book` — booking page: class summary + price → "Pay ₹X" button. Client component loads Razorpay Checkout script, calls server action to `createHold` + `createOrder`, opens checkout (UPI/cards), then posts the result to verify.
- `POST /api/payments/verify` — verify checkout signature → `confirmBooking` → redirect to `/bookings/[id]`.
- `POST /api/payments/webhook` — Razorpay `payment.captured` / `payment.failed`; verify webhook signature; calls same idempotent `confirmBooking` (covers closed tabs / network drops).
- `/bookings/[id]` — confirmation / pending / failed state.
- `/bookings` — "My bookings" list.
- Shared UI in `src/components/ui/` (Button, Card, Badge) with Tailwind; mobile-first.

## 5. Tests — Vitest
- `bookings.test.ts`: hold respects capacity; expired holds free seats; duplicate booking rejected; confirm is idempotent; confirm-after-full path.
- `payments.test.ts`: signature verification with known vectors (good/bad).
- Use a Neon dev branch or local Postgres via `DATABASE_URL` for DB tests.

## Verification
1. `pnpm install && pnpm db:migrate && pnpm db:seed && pnpm dev`.
2. `/dev-login` → pick member → `/classes` → Book → pay with Razorpay test card / test UPI (`success@razorpay`) → lands on confirmed booking; spots left decrements.
3. Failure path: use `failure@razorpay` → booking stays pending, then frees after 10 min.
4. Fill a class (capacity 1 in seed) from two members → second gets "full".
5. Webhook: run `ngrok`/Razorpay dashboard test webhook against `/api/payments/webhook`; replay it → no double confirmation.
6. `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm build` all pass.
