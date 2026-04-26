# Phase 4 — Staff Dashboard: Plan

---

## 1. Auth infrastructure

- Create `app/utils/auth.server.ts`:
  - `requireStaffAuth(request: Request): Promise<void>` — reads `staff_session` cookie, throws `redirect("/dashboard/login")` if absent or invalid.
  - `createStaffSession(redirectTo: string): Response` — sets `staff_session` cookie (HttpOnly, SameSite=Lax, Max-Age 28800) and returns a redirect response.
- Use Remix's built-in `createCookieSessionStorage` — no extra package needed. Requires a `SESSION_SECRET` env var for HMAC signing.
- Add `STAFF_PASSWORD=` and `SESSION_SECRET=` to `.env.example`.
- Read `process.env.STAFF_PASSWORD` in the login action — throw if undefined in production.

---

## 2. Login page (`/dashboard/login`)

- **`app/routes/dashboard.login.tsx`**:
  - `loader`: if already authenticated, redirect to `/dashboard`.
  - `action`: compare `password` field against `process.env.STAFF_PASSWORD`; on match call `createStaffSession("/dashboard")`; on mismatch return `{ error: "Invalid password" }`.
- Render a centered login card using PicoCSS `<article>` + `<form>`:
  - Password `<input type="password">`, submit button "Sign In".
  - Show error message when `actionData.error` is present.

---

## 3. Extend DB helpers

- Add to `app/db.server.ts`:
  - `getAllBookings()` — `SELECT bookings.*, agents.name AS agent_name, ailments.name AS ailment_name, therapies.name AS therapy_name FROM bookings JOIN agents ... JOIN ailments ... JOIN therapies ... ORDER BY appointment_at ASC`.
  - `updateBookingStatus(id: number, status: BookingStatus)` — validates that `status` is in `['pending','confirmed','complete']` and that the transition is forward-only (`pending→confirmed` or `confirmed→complete`); throws on any other input; then runs `UPDATE bookings SET status = ? WHERE id = ?`.
- Add `BookingStatus` type (`'pending' | 'confirmed' | 'complete'`) to `app/types.ts`.

---

## 4. Dashboard page (`/dashboard`)

- **`app/components/StaffBookingList.tsx`** — receives `bookings: BookingDetail[]`; renders a `<table>` with columns: Agent, Ailment, Therapy, Time, Status, Actions.
  - Actions: a small `<form method="post">` per row with hidden `bookingId` and `newStatus` fields and a single submit button ("Confirm" or "Complete" based on current status).
- **`app/routes/dashboard.tsx`**:
  - `loader`: `requireStaffAuth` → `getAllBookings()` → return bookings.
  - `action`: `requireStaffAuth` → parse `bookingId` + `newStatus` → validate transition → `updateBookingStatus()` → `redirect("/dashboard")`.
  - Wrap table in `<div style="overflow-x: auto">` for mobile scrolling.

---

## 5. Tests

- `tests/dashboard.test.ts`:
  - `getAllBookings()` returns all seeded bookings with joined names.
  - `updateBookingStatus()` advances `pending→confirmed` and `confirmed→complete` without error.
  - `updateBookingStatus()` throws on an unknown status string.
  - `updateBookingStatus()` throws on a backward transition (`confirmed→pending`, `complete→confirmed`).
  - Login action with wrong password returns `{ error: "Invalid password" }` and does not set a cookie.
  - Dashboard loader without a valid session throws a redirect to `/dashboard/login`.
