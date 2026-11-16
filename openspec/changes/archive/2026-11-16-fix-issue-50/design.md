# Design

## Context

`app/routes/dashboard.tsx` renders `<main>` with `<h1>Staff Dashboard</h1>`, the CSV link, a `<section>` holding `<h2>Clinic at a glance</h2>` and the summary, then `<StaffBookingList bookings={bookings} />`. `app/components/StaffBookingList.tsx` is presentational: a `<table>` in an overflow `<div>`, or a `<p>` when there are no bookings. No other heading on the page contains the word "Bookings". See proposal.md for why.

`app/test/dashboard-summary.test.tsx` renders `DashboardRoute` in jsdom with `@remix-run/react` mocked to `useLoaderData` and `StaffBookingList` mocked to `<p>{n} bookings listed</p>`, so the list there is a paragraph, not the table. Its tests sit outside any `describe`, so a test's full vitest name is its title alone. Its last test uses `container.querySelector("section")`, which returns the first `<section>`.

## Goals / Non-Goals

**Goals:**
- The dashboard's outline is "Staff Dashboard", "Clinic at a glance", "Bookings", and a test fails if the "Bookings" heading is missing, of another level, duplicated or out of order.

**Non-Goals:**
- A heading-outline rule for other pages, or a tool that checks outlines.
- Restyling the heading; PicoCSS's default `h2` is used.

## Decisions

- **A plain `<h2>Bookings</h2>` in the route, directly before `<StaffBookingList>`.** It is the fix issue #50 gives, the smallest change, and keeps `StaffBookingList` presentational. Alternatives: wrap the heading and list in `<section aria-labelledby>`, which the issue and the lesson allow but which gives the same outline with a second `<section>` and a second element to keep in order; or put the heading inside `StaffBookingList`, which ties the heading to the component instead of the page's outline and needs the mocked component in the tests to render it.
- **Always render the heading.** The empty clinic still has a list region, its message, so it sits under "Bookings" too. Alternative: render the heading only when there are bookings, which leaves the empty message under "Clinic at a glance" again.
- **Extend `dashboard-summary` with an ADDED requirement.** The capability already says the summary sits above the booking list. Alternative: MODIFY that first requirement, which would restate it and its scenarios for one added sentence.
- **Tests go in `app/test/dashboard-summary.test.tsx`** and read the route's own markup: the heading by `getByRole("heading", { level: 2, name: "Bookings" })`, the order by `compareDocumentPosition` against the "Clinic at a glance" heading and the mocked list text, as the first test there does. The list stand-in is a `<p>`, so "before the list" is asserted against that stand-in; the real table's order follows from the route rendering the list right after the heading. Alternative: render the real `StaffBookingList`, which needs `useNavigation` mocked and tests the component rather than the route.
- **Show each test fails on a plausible bug** with temporary edits to the route, each reverted: the heading removed; moved above the summary section; moved below the list; changed to `<h3>`; and rendered only when `bookings.length > 0`; and moved inside the summary `<section>`.

## Risks / Trade-offs

- [Another `<section>` added later above the summary would break `container.querySelector("section")` in the existing test] → This change adds none; the heading is a plain `<h2>`.
- [The page's outline is only guarded by these tests; no tool checks it] → A task reads the rendered outline once, from the test's DOM or the built app, before the change is done.
- [A heading above "No bookings yet. Check back…" repeats the idea twice on an empty clinic] → Accepted; the outline stays correct and the summary's own message is unchanged.
