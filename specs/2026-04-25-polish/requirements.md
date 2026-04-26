# Phase 6 — Polish: Requirements

## Scope

A final hardening pass across the entire app: empty states, loading/pending UI, error boundaries, and a responsive audit. No new features — only quality improvements to existing pages.

---

## Component 1 — Empty States

Every list or data-driven page must handle the zero-data case gracefully.

| Route | Empty state copy |
|---|---|
| `/ailments` | "No ailments on record yet." |
| `/therapies` | "No therapies available yet." |
| `/agents` | "No agents registered yet." |
| `/book` | Dropdowns will never be empty (seeded), but if somehow empty: show an inline notice and disable submit. |
| `/dashboard` | "No bookings yet. Check back after agents start booking appointments." |
| `/my-appointments` (no bookings) | Handled in Phase 5 spec. |

---

## Component 2 — Pending / Loading UI

Remix's `useNavigation()` hook provides transition state. On any form submission or navigation:

- While `navigation.state === "submitting"` or `"loading"`: disable the submit button and show a brief inline label ("Saving…" / "Loading…").
- Apply this consistently to:
  - Booking form submit button (`/book`)
  - Staff dashboard status-advance buttons (`/dashboard`)
  - Agent selector button (`/my-appointments`)

No full-page spinners — button-level feedback only.

---

## Component 3 — Error Boundaries

Add a `ErrorBoundary` export to every route file that does not already have one:

- Display a friendly message: "Something went wrong. Please try again."
- Include a "Go home" link to `/`.
- Preserve the nav drawer (if the root layout is unaffected).

Routes that need an `ErrorBoundary`:
- `app/routes/_index.tsx`
- `app/routes/ailments.tsx`
- `app/routes/therapies.tsx`
- `app/routes/agents.tsx`
- `app/routes/book.tsx`
- `app/routes/book.confirmation.tsx`
- `app/routes/dashboard.tsx`
- `app/routes/my-appointments.tsx`

---

## Component 4 — Responsive Audit

Final pass at 320 px, 768 px, and 1280 px on every page:

- No horizontal overflow / scroll on any page at 320 px.
- Staff dashboard table is wrapped in `overflow-x: auto` so it scrolls horizontally on mobile.
- Nav drawer opens and closes correctly at all viewports.
- All form inputs are full-width on mobile (`width: 100%`).
- Booking confirmation and agent appointment cards stack vertically on mobile.

---

## Component 5 — TypeScript & Lint Cleanup

- `npm run typecheck` (or `tsc --noEmit`) reports zero errors.
- No `any` casts introduced during previous phases — replace with proper types.
- Remove any `console.log` calls left from development.

---

## Out of Scope

- Accessibility audit beyond keyboard-nav already required by Phase 2.
- Performance profiling or bundle size optimization.
- Animation or transition polish beyond the existing nav drawer.
