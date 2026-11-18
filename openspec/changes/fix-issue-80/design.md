# Design

## Context

`app/routes/dashboard.tsx` renders one `<h2>Bookings</h2>` (line 72), after the summary `</section>` and before `<StaffBookingList bookings={bookings} />`. `app/components/StaffBookingList.tsx` renders a `<p>` when the list is empty and otherwise a `<table>` whose header cells are `<th>`; it has no `h1`-`h6`. The behaviour is already stated by the `dashboard-summary` requirement "Booking list has its own Bookings heading below the summary", scenario "Bookings is the only heading of that name and is level 2". See proposal.md for why it is under-pinned.

`app/test/dashboard-summary.test.tsx` mocks `@remix-run/react` (`useLoaderData`, `useRouteError`, `isRouteErrorResponse`) and `~/components/StaffBookingList` at file scope. Its tests sit outside any `describe`, so a full vitest name is the title alone. The real component calls `useNavigation()` from `@remix-run/react`, which that mock does not provide; `app/test/booking-form.test.tsx` mocks it as `useNavigation: () => ({ state: "idle" })`.

Run in a throwaway copy of the repository before planning, the route-duplicate mutation fails "dashboard has exactly one heading named Bookings and it is level 2" with `AssertionError: expected [ <h2></h2>, <h2></h2> ] to have a length of 1 but got 2` at `app/test/dashboard-summary.test.tsx:81:64`, and the same test still passes when a heading is added to the real list component, because the list is mocked there.

## Goals / Non-Goals

**Goals:**
- Evidence that the existing route-level test fails on a duplicated `<h2>Bookings</h2>` in the route.
- A test that renders the real `StaffBookingList` and fails on a second "Bookings" heading from the component, for a non-empty and an empty list.

**Non-Goals:**
- Any change to `app/routes/dashboard.tsx` or `app/components/StaffBookingList.tsx`; the list stays presentational (`fix-issue-50`).
- A heading-outline helper or a lint rule for the page; `fix-issue-50` listed that as a non-goal.
- Changing any test in `dashboard-summary.test.tsx` or `dashboard-link.test.tsx`, or un-mocking the list there.
- A spec delta.

## Decisions

- **The real-component tests go in a new file, `app/test/dashboard-headings.test.tsx`.** The `vi.mock` of the list in `dashboard-summary.test.tsx` applies to every test in that file, so a new file leaves those tests and their vitest names alone. Alternative: `vi.doUnmock` or `vi.importActual` inside `dashboard-summary.test.tsx`, which makes one file mix two mocking setups.
- **Mock only `@remix-run/react`, never the list.** The mock is `useLoaderData`, `useRouteError`, `isRouteErrorResponse` and `useNavigation: () => ({ state: "idle" })`, the last copied from `booking-form.test.tsx`. The route and the list render for real, so a heading from either counts.
- **Two tests, one per branch of the list**, titled "dashboard with the real booking list has exactly one heading named Bookings, at level 2" (one booking, summary with a total of 1) and "dashboard with the real empty booking list has exactly one heading named Bookings, at level 2" (no bookings, empty summary). Each checks that its branch really rendered (`getByRole("table")`; the text "Check back after agents start booking appointments"), so a test cannot pass while the list is absent. Each asserts `getAllByRole("heading", { name: "Bookings" })` has length 1 and `getByRole("heading", { level: 2, name: "Bookings" })` is present, the pair the route-level test uses. The two branches are separate code in the component; one test could not show each is caught.
- **Count by role and name, not by tag.** `getAllByRole("heading", ...)` also sees `<h3>Bookings</h3>` or `role="heading"`. The `<th>` cells have role `columnheader`, not `heading`, so the table header does not count.
- **Show the tests fail with throwaway edits, never committed**, each followed by a revert with `git checkout --` and a rerun that exits 0: the route's `<h2>Bookings</h2>` written twice (the route-level test and both new tests fail); `<h2>Bookings</h2>` added as the first child of the list's `<div>` (only the non-empty new test fails); the empty branch returning `<><h2>Bookings</h2><p>…</p></>` (only the empty new test fails). A non-zero exit alone does not show why, so the tasks run vitest directly for the failure text and `scripts/run-one-test.mjs` for the pass/fail exit. Alternative: a committed mutation fixture, which the intent rules out.
- **No spec delta.** `.openspec.yaml` sets `skip_specs: true`, as `fix-issue-79` and `fix-issue-64` did.
- **Changelog entry.** `## <date> · fix-issue-80` with one bullet, copying the form of the entry headed `## 2026-11-15 · fix-issue-33`.

## Risks / Trade-offs

- [A future `<caption>` or heading in the list would fail the new tests only if it is named "Bookings"] → Intended; any other heading does not affect the count, so the tests do not pin the list's whole outline.
- [A non-zero exit on a mutation could come from a misnamed test or a syntax error in the edit] → Each mutation is preceded by a run of the same command on the unmutated tree that exits 0, `git diff -U0` shows the edit, and the vitest output must show the `toHaveLength(1)` assertion failure.
- [A leftover mutation would ship] → The last task checks `git status --short` and `git diff --stat origin/main` (the local `main` ref can be stale), and requires the route and the component absent.
- [The `useNavigation` mock goes out of step with the component] → The component reads only `navigation.state`; a change that reads more fails the new tests loudly, not silently.
