# Phase 6 — Polish: Validation

## Automated (Vitest)

No new test files required — existing tests must continue to pass after all changes.

Run `npm test` — all tests green.

---

## Manual Checklist

Run `npm run dev` and verify each item.

### Empty States

- [ ] `/ailments` with no data → "No ailments on record yet."
- [ ] `/therapies` with no data → "No therapies available yet."
- [ ] `/agents` with no data → "No agents registered yet."
- [ ] `/dashboard` with no bookings → descriptive message visible
- [ ] `/book` submit button is disabled when any dropdown list is unexpectedly empty

### Pending / Loading UI

- [ ] Booking form submit button shows "Saving…" and is disabled while the form is submitting
- [ ] Staff dashboard status-advance buttons show disabled state during submission
- [ ] Agent selector button shows "Loading…" while navigating to results

### Error Boundaries

- [ ] Navigating to `/ailments` with a simulated loader error shows friendly error message and "Go home" link — not a white screen
- [ ] Navigating to `/book/confirmation?id=99999` (non-existent) shows "Page not found." — not a crash

### Responsive Audit (320 px, 768 px, 1280 px)

- [ ] All pages: no horizontal overflow at 320 px
- [ ] `/dashboard`: table scrolls horizontally at 320 px; does not break layout
- [ ] Nav drawer: opens/closes correctly at all three widths
- [ ] All form inputs: full-width on mobile
- [ ] Booking confirmation card: stacks vertically on mobile
- [ ] Appointment cards: stack vertically on mobile

### TypeScript & Lint

- [ ] `tsc --noEmit` reports zero errors
- [ ] No `any` casts in `app/` (search with `grep -r ": any" app/`)
- [ ] No `console.log` calls in `app/` (search with `grep -r "console.log" app/`)

---

## Merge Criteria

Phase 6 (and the MVP branch) is ready to merge when:
1. All Vitest tests continue to pass.
2. Every manual checklist item is checked.
3. Zero TypeScript errors.
4. No stray `any` casts or `console.log` calls.
