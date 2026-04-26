# Phase 4 — Staff Dashboard: Validation

## Automated (Vitest)

All tests must pass (`npm test`) before this phase is mergeable.

| Test | What it asserts |
|---|---|
| `getAllBookings` helper | Returns all seeded bookings with joined `agent_name`, `ailment_name`, `therapy_name` |
| `updateBookingStatus` helper | Advances status correctly; row reflects new status after update |
| Login action — wrong password | Returns `{ error: "Invalid password" }`; no session cookie set |
| Login action — correct password | Returns a redirect response with `Set-Cookie: staff_session` header |
| Dashboard loader — no session | Throws/returns a redirect to `/dashboard/login` |
| Dashboard loader — valid session | Returns booking list without redirect |

---

## Manual Checklist

Run `npm run dev` and verify each item in a browser.

### Login (`/dashboard/login`)

- [ ] `/dashboard/login` renders a password input and "Sign In" button
- [ ] Submitting an incorrect password shows "Invalid password" error
- [ ] Submitting the correct password redirects to `/dashboard`
- [ ] Session persists across page reloads (cookie not lost on refresh)

### Dashboard (`/dashboard`)

- [ ] Visiting `/dashboard` without being logged in redirects to `/dashboard/login`
- [ ] Logged-in: all bookings are listed with agent, ailment, therapy, time, status
- [ ] A `pending` booking shows a "Confirm" button
- [ ] Clicking "Confirm" advances status to `confirmed` and re-renders the table
- [ ] A `confirmed` booking shows a "Complete" button
- [ ] Clicking "Complete" advances status to `complete` and re-renders the table
- [ ] A `complete` booking shows no action button

---

## Cross-Cutting Checks

### Responsive

- [ ] Dashboard table scrolls horizontally on a 320 px viewport without breaking the layout
- [ ] Login card is centered and usable at all viewports

### Quality

- [ ] `STAFF_PASSWORD` is documented in `.env.example`
- [ ] No TypeScript errors (`tsc --noEmit`)

---

## Merge Criteria

Phase 4 is ready to merge when:
1. All Vitest tests pass.
2. Every manual checklist item is checked.
3. No TypeScript errors.
