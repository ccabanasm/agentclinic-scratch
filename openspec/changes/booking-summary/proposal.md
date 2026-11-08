# Proposal

## Why

Staff open the dashboard to see how the clinic is doing, and today they get a table they have to read
row by row: how many bookings there are, how many still wait for a confirmation, which therapy is
the favourite and who is due next are all counting jobs. A short summary above the list answers
those at a glance.

## What Changes

- Add `app/utils/summary.ts`, exporting a pure function `summarizeBookings(bookings, now)` and the
  type `BookingSummary`. `bookings` is a `BookingDetail[]` and `now` is a string of the form
  `YYYY-MM-DDTHH:MM`. The summary holds `total`, `byStatus` (always the three keys `pending`,
  `confirmed` and `complete`, 0 for a status no booking has), `topTherapy` (`{ name, count }`, or
  `null` with no bookings; a tie goes to the name that sorts first by a plain, case-sensitive string
  comparison) and `nextAppointment` (the `BookingDetail` due next, or `null`).
- A booking is a candidate for `nextAppointment` only when its status is not `complete`, its
  `appointment_at` is exactly `YYYY-MM-DDTHH:MM`, and it is the same as `now` or later. The earliest
  `appointment_at` wins and the lower `id` breaks a tie. A booking with any other `appointment_at`
  still counts in `total`, `byStatus` and `topTherapy`, but is never the next appointment. The
  function changes neither the array nor the bookings in it.
- The staff dashboard (`app/routes/dashboard.tsx`) shows a section headed "Clinic at a glance"
  above the booking list: the total, the count for each status, the top therapy with its count and
  the next appointment (agent, therapy and time). With no bookings the section says so instead of
  showing zeros and empty fields.
- The dashboard loader computes the summary from the bookings it already reads, with `now` built
  from the server's local date and time as `YYYY-MM-DDTHH:MM`.
- Record the change in `CHANGELOG.md`.
- Out of scope: any change to the database, to the booking action, to the CSV export or to the status
  buttons. The "Download CSV" link stays on the dashboard, with or without bookings.

## Capabilities

### New Capabilities
- `dashboard-summary`: the "Clinic at a glance" summary on the staff dashboard and the rules for
  computing it from the bookings (counts, top therapy, next appointment, the current local time).

### Modified Capabilities

None. `bookings-export` keeps its requirements, including the "Download CSV" link.

## Impact

- New: `app/utils/summary.ts`, `app/test/summary.test.ts`, and tests for the dashboard loader and
  component.
- Changed: `app/routes/dashboard.tsx` (loader returns `{ bookings, summary }`, the component renders
  the section) and `app/test/dashboard-link.test.tsx` (its loader data gains a `summary`; the test
  titles and assertions stay). `CHANGELOG.md` gains an entry.
- No new dependency, query, route or schema change. The summary reads the rows `getAllBookings()`
  already returns, so the status buttons' redirect to `/dashboard` reruns the loader and refreshes it.
