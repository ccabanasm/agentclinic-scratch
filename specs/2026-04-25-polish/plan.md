# Phase 6 — Polish: Plan

---

## 1. Empty states

For each route, add a conditional branch in the component when the data array is empty:

- `app/components/AilmentsList.tsx` — if `ailments.length === 0`, render `<p>No ailments on record yet.</p>`.
- `app/components/TherapiesList.tsx` — if `therapies.length === 0`, render `<p>No therapies available yet.</p>`.
- `app/components/AgentsList.tsx` — if `agents.length === 0`, render `<p>No agents registered yet.</p>`.
- `app/components/StaffBookingList.tsx` — if `bookings.length === 0`, render `<p>No bookings yet. Check back after agents start booking appointments.</p>`.
- `app/components/BookingForm.tsx` — if any dropdown list is empty, show an inline notice and set `disabled` on the submit button.

---

## 2. Pending / loading UI

In each form-bearing component, read `useNavigation()` from `@remix-run/react`:
- Derive `const isSubmitting = navigation.state !== "idle"`.
- Set `disabled={isSubmitting}` on the submit button.
- Change button text while submitting: "Saving…" for write actions, "Loading…" for GET navigations.

Apply to:
- `app/components/BookingForm.tsx`
- `app/components/StaffBookingList.tsx` (each status-advance button)
- `app/components/AgentAppointments.tsx` (selector button)

---

## 3. Error boundaries

Add an `export function ErrorBoundary()` to each route file that lacks one. Use `useRouteError()` and `isRouteErrorResponse()` from `@remix-run/react` to distinguish 404s from unexpected errors:

```tsx
export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) && error.status === 404
    ? "Page not found."
    : "Something went wrong. Please try again.";
  return (
    <main>
      <h1>{message}</h1>
      <a href="/">Go home</a>
    </main>
  );
}
```

Routes to update: `_index`, `ailments`, `therapies`, `agents`, `book`, `book.confirmation`, `dashboard`, `my-appointments`.

---

## 4. Responsive audit

Manual pass at 320 px, 768 px, 1280 px — fix any issues found:

- Wrap `<StaffBookingList>` table container with `overflow-x: auto`.
- Ensure all `<input>`, `<select>` in forms have `width: 100%` on mobile (PicoCSS default; verify it applies).
- Confirm nav drawer open/close at all widths.
- Confirm booking confirmation and appointment cards stack vertically on narrow viewports.

---

## 5. TypeScript & lint cleanup

- Run `tsc --noEmit` and fix all errors.
- Search for `any` type casts introduced in Phases 3–5 and replace with proper types.
- Remove `console.log` calls: `grep -r "console.log" app/`.
