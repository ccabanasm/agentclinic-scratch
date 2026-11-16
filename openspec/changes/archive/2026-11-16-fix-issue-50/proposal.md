# Proposal

## Why

Issue #50 (an accessibility finding left open when PR #49 merged) points out that the staff dashboard's booking table has no heading of its own. `app/routes/dashboard.tsx` renders `<h1>Staff Dashboard</h1>`, then a `<section>` headed `<h2>Clinic at a glance</h2>`, then `<StaffBookingList>`, which renders a bare `<table>` (or a paragraph when there are no bookings). A screen reader user moving by heading hears "Staff Dashboard" and "Clinic at a glance" and finds no heading to jump to the bookings, the dashboard's main task; the table, with its Confirm and Complete buttons, sounds like part of the summary. The lesson `ui-new-page-section-heading-needs-a-sibling-heading-for-existing-content` was recorded from this finding. No project tool checks the heading outline, so a test is the only guard.

## What Changes

- `app/routes/dashboard.tsx` renders `<h2>Bookings</h2>` immediately before `<StaffBookingList>`, after the "Clinic at a glance" section, whether or not there are bookings. It is a plain heading, with no wrapping `<section>`.
- The `dashboard-summary` capability gains a requirement that the booking list sits under a level-2 heading named "Bookings" that follows the summary section, with scenarios for the order and for the empty clinic.
- `app/test/dashboard-summary.test.tsx` gains tests for those scenarios.
- `CHANGELOG.md` records the change.

Out of scope: `app/components/StaffBookingList.tsx` stays presentational and unchanged; no other route or component changes; no `<section aria-labelledby>` wrapper; no heading-outline rule for other pages.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dashboard-summary`: a new requirement states that the booking list has its own level-2 "Bookings" heading below the "Clinic at a glance" section. The existing requirements are unchanged.

## Impact

- Code: `app/routes/dashboard.tsx`, one added element.
- Spec: one added requirement in `dashboard-summary`.
- Tests: `app/test/dashboard-summary.test.tsx`.
- Docs: `CHANGELOG.md` gains an entry.
- No change to the database, authentication, styles or dependencies.
