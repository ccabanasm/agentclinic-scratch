# Phase 3 — Booking Flow: Validation

## Automated (Vitest)

All tests must pass (`npm test`) before this phase is mergeable.

| Test | What it asserts |
|---|---|
| `createBooking` helper | Inserts a row and returns a valid integer id |
| `getBookingById` helper | Returns `agent_name`, `ailment_name`, `therapy_name`, `appointment_at`, `status` for an existing booking |
| `book` action — missing fields | Returns `{ errors }` object with at least one field error; no row inserted |
| `book` action — valid data | Returns a redirect response to `/book/confirmation?id=N` |

---

## Manual Checklist

Run `npm run dev` and verify each item in a browser.

### Booking Form (`/book`)

- [ ] `/book` loads without error
- [ ] Agent dropdown lists all seeded agents
- [ ] Ailment dropdown lists all seeded ailments
- [ ] Therapy dropdown lists all seeded therapies
- [ ] Submitting with any field empty shows a field-level error message
- [ ] Submitting with all fields filled inserts a booking and redirects to confirmation

### Confirmation Page (`/book/confirmation`)

- [ ] Confirmation page shows agent name, ailment, therapy, appointment datetime, and status "pending"
- [ ] "Back to Home" link works
- [ ] Visiting `/book/confirmation` without a valid `?id` param returns a graceful 404 (not a crash)

### Navigation

- [ ] "Book Appointment" appears in the nav drawer and links to `/book`

---

## Cross-Cutting Checks

### Responsive

- [ ] Booking form is usable at 320 px — no horizontal overflow
- [ ] All dropdowns and datetime input are full-width on mobile

### Quality

- [ ] No TypeScript errors (`tsc --noEmit`)
- [ ] No broken links introduced

---

## Merge Criteria

Phase 3 is ready to merge when:
1. All Vitest tests pass.
2. Every manual checklist item is checked.
3. No TypeScript errors.
