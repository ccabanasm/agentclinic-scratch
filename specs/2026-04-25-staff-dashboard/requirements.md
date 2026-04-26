# Phase 4 — Staff Dashboard: Requirements

## Scope

A password-protected route at `/dashboard` where clinic staff can see all bookings and advance their status. Login is enforced via a session cookie checked against an env-var password.

---

## Component 1 — Authentication

### Login page (`/dashboard/login`)

**Route file:** `app/routes/dashboard.login.tsx`

- Renders a login form with a single password field.
- `action` compares the submitted password against `process.env.STAFF_PASSWORD`.
- On match: set a signed session cookie (`staff_session`) and redirect to `/dashboard`.
- On mismatch: re-render with a generic "Invalid password" message (no hint about what was wrong).
- Session cookie is `HttpOnly`, `SameSite=Lax`, and expires after 8 hours.

### Auth guard

`app/utils/auth.server.ts` — a `requireStaffAuth(request)` helper that:
- Reads the `staff_session` cookie.
- If valid: returns (no-op).
- If missing or invalid: throws `redirect("/dashboard/login")`.

All dashboard loaders and actions call this helper first.

### `.env` setup

Add `STAFF_PASSWORD` to `.env.example`. Document in the project README that this must be set before running.

---

## Component 2 — Bookings List (`/dashboard`)

**Route file:** `app/routes/dashboard.tsx`  
**Component file:** `app/components/StaffBookingList.tsx`

- Loader calls `requireStaffAuth`, then fetches all bookings joined to agent, ailment, and therapy names, ordered by `appointment_at` ascending.
- Displays a table with columns: Agent, Ailment, Therapy, Appointment Time, Status, Actions.
- **Actions column:** status-advance buttons rendered based on current status:
  - `pending` → show "Confirm" button (advances to `confirmed`).
  - `confirmed` → show "Complete" button (advances to `complete`).
  - `complete` → no button (terminal state).
- Each button submits a form `POST` to `/dashboard` with `bookingId` and `newStatus` hidden fields.
- After update, redirect back to `/dashboard` (PRG pattern).

---

## Design Constraints

- PicoCSS semantic table (`<table>`) for the bookings list.
- Login page uses PicoCSS form styles — no custom layout needed beyond centering the card.
- Mobile-first: table must be horizontally scrollable on narrow viewports (CSS `overflow-x: auto` on a wrapper).

---

## Out of Scope

- Multiple staff accounts or roles.
- Filtering or searching bookings.
- Deleting bookings.
- Booking detail page.
