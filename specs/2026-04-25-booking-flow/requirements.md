# Phase 3 — Booking Flow: Requirements

## Scope

Add end-to-end appointment booking. An agent selects their identity, ailment, and therapy from dropdowns, picks a date/time, submits the form, and lands on a confirmation page. All data is persisted to SQLite.

---

## Component 1 — Bookings Table

Extend the existing SQLite schema with a `bookings` table:

```sql
CREATE TABLE IF NOT EXISTS bookings (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id      INTEGER NOT NULL REFERENCES agents(id),
  ailment_id    INTEGER NOT NULL REFERENCES ailments(id),
  therapy_id    INTEGER NOT NULL REFERENCES therapies(id),
  appointment_at TEXT NOT NULL,   -- ISO-8601 datetime string
  status        TEXT NOT NULL DEFAULT 'pending'
);
```

- `status` is one of: `pending`, `confirmed`, `complete`.
- `appointment_at` is stored as an ISO-8601 string (e.g. `2026-05-01T14:00`).

Add this table to `db/schema.sql` and run it on boot in `app/db.server.ts`.

---

## Component 2 — Booking Form (`/book`)

**Route file:** `app/routes/book.tsx`  
**Component file:** `app/components/BookingForm.tsx`

The form collects:

| Field | Input type | Source |
|---|---|---|
| Agent | `<select>` | All rows from `agents` table |
| Ailment | `<select>` | All rows from `ailments` table |
| Therapy | `<select>` | All rows from `therapies` table |
| Preferred time | `<input type="datetime-local">` | Free entry by user |

- All four fields are required; server-side validation returns field-level errors if any are missing or invalid.
- The `loader` fetches agents, ailments, and therapies to populate dropdowns.
- The `action` inserts a row into `bookings` and redirects to `/book/confirmation?id={bookingId}` on success.
- On validation failure, re-render the form with error messages and preserved field values.

---

## Component 3 — Confirmation Page (`/book/confirmation`)

**Route file:** `app/routes/book.confirmation.tsx`  
**Component file:** `app/components/BookingConfirmation.tsx`

- Receives `?id=` query param; loader fetches the booking joined to agent, ailment, and therapy names.
- Displays: agent name, ailment name, therapy name, appointment datetime, status (`pending`).
- Includes a link back to `/` (home).

---

## Navigation

- Add a "Book Appointment" link to the nav drawer (alongside Home, Ailments, Therapies, Agents).

---

## Out of Scope

- Payment, cancellations, or rescheduling.
- Email confirmation.
- Time slot availability / conflict detection.
- Authentication for the booking agent — any visitor can book as any agent.
