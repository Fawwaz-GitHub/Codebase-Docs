# Plan: draft Spec 001 for member class booking (no payments)

## Context
You asked for a page where members book a class and pay for it. PROJECT.md and AGENTS.md list payments as a non-goal: fees stay on FitZone's Razorpay payment links, and the guardrails say not to write checkout or Razorpay code. You chose **booking only**.

The repo is in Phase 0. There is no code, no `package.json` and no specs. AGENTS.md requires an approved spec before building anything bigger than a bug fix, and several booking rules are still open client questions. So this task produces **only a draft spec** for your approval. App code comes in a later task, once the spec is approved.

## Deliverable
Create `docs/specs/001-member-booking/spec.md` from `docs/specs/_template.md`. Status: **Draft**. Goal: PROJECT.md goals #1 (members book and cancel) and #2 (no overbooking).

### Contents
- **Why:** members currently book through the front desk (exact current process is a TODO in PROJECT.md). Goals #1 and #2.
- **User stories (Member):** browse the branch timetable by day; book a class session in two taps; see "N spots left" and booking state; cancel with a confirmation dialog; see upcoming bookings.
- **Acceptance criteria (testable):**
  - Timetable shows class sessions for the selected branch and day, with times in IST (`Asia/Kolkata`), trainer, class type tag and spots left.
  - Booking creates a `Booking` with status `booked`. Capacity is checked inside a DB transaction that locks the `ClassSession` row and counts active bookings (`booked` + `attended`). Two concurrent requests for the last spot produce exactly one booking.
  - The unique partial index stops a member from booking the same class session twice.
  - A failed booking says why: full, already booked, class cancelled or started, too late.
  - Cancellation sets status `cancelled` and `cancelled_at` (soft cancel) after a confirmation dialog.
  - "My bookings" lists upcoming `booked` sessions.
  - The server action checks role = member and branch access, and validates input with Zod.
  - Screens are checked at 360px and desktop widths, with loading (skeleton), empty and error states. Touch targets are at least 44px, and state is shown with text as well as colour.
- **Edge cases:** last-spot race; class session cancelled after booking; booking a session that has already started; class session in the past; member double-tap.
- **Out of scope:** **payments of any kind** (Razorpay links stay outside the app; there is no fee display logic); waitlist; reminders and notifications; trainer roster and attendance (separate spec); timetable editing.
- **Open questions** (copied from PROJECT.md, blocking approval): sign-in method and account creation; whether to check for an active membership and where that data comes from; how far ahead members can book; cancellation cut-off; per-member booking limits; waitlist; home branch only vs any branch.
- **Plan section (high level, no code):** routes `src/app/(member)/timetable`, `src/app/(member)/bookings`; `src/server/bookings.ts` (`bookClassSession`, `cancelBooking`, `listTimetable`, `listMyBookings`); schema entities from `docs/DATA.md`; one shared date helper; UI from `src/components/ui/` (Card, Badge, Button, Dialog, EmptyState, Skeleton, Toast). Depends on scaffolding (Next.js, Drizzle, auth helper), which needs its own spec or task first.
- **Tests:** capacity race (concurrent transactions), duplicate booking, cancellation rules, permission checks.
- **Tasks:** a short ordered list, each step ending in a verifiable state.

Use only glossary terms: `ClassSession`, `Booking`, `spotsLeft`, timetable. Never "slot", "reservation" or "appointment".

## Files
- New: `docs/specs/001-member-booking/spec.md`
- No other files change.

## Verification
- The spec follows the template structure and uses only glossary terms (grep the spec for slot, reservation, appointment and payment wording outside Out of scope).
- Every acceptance criterion is testable, and every open question is listed.
- Hand the spec to you for review and approval. No code is written until you approve it.
