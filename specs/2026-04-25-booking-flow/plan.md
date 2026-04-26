# Phase 3 — Booking Flow: Plan

---

## 1. Extend the database schema

- Add `bookings` table to `db/schema.sql`:
  ```sql
  CREATE TABLE IF NOT EXISTS bookings (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    agent_id       INTEGER NOT NULL REFERENCES agents(id),
    ailment_id     INTEGER NOT NULL REFERENCES ailments(id),
    therapy_id     INTEGER NOT NULL REFERENCES therapies(id),
    appointment_at TEXT NOT NULL,
    status         TEXT NOT NULL DEFAULT 'pending'
  );
  ```
- `app/db.server.ts` already runs schema on boot — the new table is picked up automatically.
- Add `Booking` and `BookingDetail` TypeScript interfaces to `app/types.ts`.
- Add typed query helpers to `app/db.server.ts`:
  - `getAgents()` (already exists or reuse)
  - `getAilments()` (already exists or reuse)
  - `getTherapies()` (already exists or reuse)
  - `createBooking(data)` — inserts and returns the new `id`
  - `getBookingById(id)` — fetches booking joined to agent/ailment/therapy names

---

## 2. Booking form (`/book`)

- **`app/components/BookingForm.tsx`** — controlled form with four fields:
  - `<select name="agentId">` populated from loader data
  - `<select name="ailmentId">` populated from loader data
  - `<select name="therapyId">` populated from loader data
  - `<input type="datetime-local" name="appointmentAt">`
  - Submit button: "Book Appointment"
  - Render field-level error messages beside each input when `actionData.errors` is present.
- **`app/routes/book.tsx`**:
  - `loader`: fetch agents, ailments, therapies; return as `{ agents, ailments, therapies }`.
  - `action`: parse and validate form fields → if errors, return `{ errors, values }`; else insert booking → redirect to `/book/confirmation?id={id}`.

---

## 3. Confirmation page (`/book/confirmation`)

- **`app/components/BookingConfirmation.tsx`** — display booking summary card.
- **`app/routes/book.confirmation.tsx`**:
  - `loader`: read `?id` param → call `getBookingById(id)` → return booking detail; 404 if not found.
  - Render `<BookingConfirmation>` with booking data.
  - Include "Back to Home" link.

---

## 4. Nav drawer update

- Add "Book Appointment" link to `app/components/NavDrawer.tsx` alongside existing links.

---

## 5. Tests

- `tests/booking.test.ts`:
  - `createBooking` inserts a row and returns a valid id.
  - `getBookingById` returns joined fields (`agent_name`, `ailment_name`, `therapy_name`, `appointment_at`, `status`).
  - `book` action with missing fields returns validation errors (no DB write).
  - `book` action with valid fields inserts a booking and returns a redirect response.
