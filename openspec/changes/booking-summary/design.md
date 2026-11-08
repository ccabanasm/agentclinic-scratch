# Design

## Context

- `getAllBookings()` in `app/db.server.ts` returns `BookingDetail[]` (`id`, `agent_name`,
  `ailment_name`, `therapy_name`, `appointment_at`, `status`), ordered by `appointment_at` ascending.
  The loader in `app/routes/dashboard.tsx` is `requireStaffAuth` and then `{ bookings: getAllBookings() }`.
- `db/schema.sql` has `appointment_at TEXT NOT NULL` and `status TEXT NOT NULL DEFAULT 'pending'`
  with no CHECK on either. The booking action checks the `YYYY-MM-DDTHH:MM` shape only since the
  `bookings-csv-export` change, so older rows can hold any text.
- `appointment_at` comes from a `datetime-local` input, so it is a plain local time with no zone.
- `app/utils/csv.ts` is the model for a pure function over `BookingDetail[]`: it sorts a copy
  (`[...bookings].sort`) and holds its own `APPOINTMENT_AT_SHAPE`; `app/routes/book.tsx` holds a
  third copy of the same regex.
- `StaffBookingList` shows a time as `YYYY-MM-DD HH:MM` through a private `formatDateTime`, and
  shows "No bookings yet. Check back after agents start booking appointments." when empty.
- `vite.config.ts` turns on `v3_singleFetch`, so loader data is serialised; the summary is plain
  data (numbers, strings, `null` and a booking) and survives it.
- `app/test/dashboard-link.test.tsx` renders `DashboardRoute` with a mocked `useLoaderData` that
  returns only `{ bookings }`, and with `StaffBookingList` mocked.

See proposal.md for why, and `specs/dashboard-summary/spec.md` for the behaviour.

## Goals / Non-Goals

**Goals:**
- The figures come from a pure function of the bookings and `now`, tested with literal inputs, no
  database, no server and no clock.
- The loader and the component stay thin: the loader reads, calls the function with the local time
  and returns; the component only lays the result out.

**Non-Goals:**
- No change to `getAllBookings()`, its order, `db/schema.sql`, the booking action, the CSV export or
  `StaffBookingList` (so its status buttons).
- No calendar validation of `appointment_at` and no time zone setting (see Risks).

## Decisions

**`summarizeBookings(bookings, now)` and `BookingSummary` in `app/utils/summary.ts`.** No `.server`
suffix: it holds no secret and reads no database, like `csv.ts`. `BookingSummary` is
`{ total: number; byStatus: Record<BookingStatus, number>; topTherapy: { name: string; count: number } | null; nextAppointment: BookingDetail | null }`.
It makes one pass to count and one to pick the next appointment, reads the input and never sorts,
splices or assigns to it or to a booking, and returns the booking object itself (not a copy) as
`nextAppointment`. Alternative: sort a copy by time and take the first candidate. Rejected: a
single pass for the minimum needs no copy, so there is nothing to mutate.

**Comparisons are on strings, ids are numbers.** Therapy names and `appointment_at` are compared
with plain `<` and `>` on the strings, which is UTF-16 code unit order, so `Zen` sorts before
`apple`. `appointment_at` is zero-padded and fixed-width once it passes the shape check, so string
order is time order. Ids tie-break with `a.id - b.id` (or `<`) on numbers, so 9 comes before 10.
Alternatives: `localeCompare` (puts `apple` before `Zen`, and varies with the runtime's locale) and
lower-casing the names (not case-sensitive). Both rejected: the settled rule is plain,
case-sensitive.

**The shape check is the anchored regex `/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/`, copied into
`summary.ts`.** `csv.ts` and `book.tsx` each hold the same pattern. Exporting one constant would
touch `csv.ts` and `book.tsx`, and the booking action is out of scope, so `summary.ts` keeps a local
copy. The check is syntactic only: `2026-13-45T99:99` has the shape and is a candidate (and sorts
as text). Staff cannot create such a row through the form (the browser's `datetime-local` gives
real dates), so a calendar check would add code for no reachable case. `$` is safe because the
pattern has no `m` flag and `\d{2}` cannot match a trailing line feed.

**`byStatus` has exactly the keys `pending`, `confirmed` and `complete`, starting at 0.** A booking
whose stored status is none of the three (the schema allows it, the type does not) counts in `total`
and `topTherapy` and, being not `complete`, can be the next appointment; it is in no `byStatus`
count, and no key is added for it. Alternatives: throw, or add an `other` bucket. Rejected: the
first would take the dashboard down for one bad row, and the second breaks the three-key shape.

**The loader builds `now` from the server's local getters.** A small function in `dashboard.tsx`
(not exported from the route module, which would add a route export Remix does not know) formats
`new Date()` with `getFullYear`, `getMonth() + 1`, `getDate`, `getHours` and `getMinutes`, each
zero-padded to two digits and the year to four, as `YYYY-MM-DDTHH:MM`. `toISOString()` is
rejected: it is UTC, so on a server east or west of UTC every appointment would be compared with a
time several hours off. Running the getters under `TZ=Asia/Tokyo` at 2026-11-06T23:30Z gives
2026-11-07T08:30 and under `TZ=America/Sao_Paulo` at 2026-11-06T00:30Z gives 2026-11-05T21:30,
which the spec's scenarios use. The loader keeps `requireStaffAuth` as its first line and returns
`{ bookings, summary }`, reading the bookings once and passing the same array to
`summarizeBookings`, which does not change it, so the list below keeps its order.

**The section is markup in `DashboardRoute`, above `StaffBookingList` and below the "Download CSV"
link.** A `<section>` with `<h2>Clinic at a glance</h2>`, and a `<dl>` of the labelled values
("Total", "Pending", "Confirmed", "Complete", "Top therapy", "Next appointment"), which PicoCSS
styles without custom CSS and which reads in one column from 320 px. The values are React text
nodes, so an agent or therapy name containing markup is escaped. With `summary.total === 0` the
section holds only `<p>No bookings yet.</p>`. With bookings but `nextAppointment === null`, the
"Next appointment" value reads "No upcoming appointment". The next appointment reads
`<agent_name> · <therapy_name> · <YYYY-MM-DD HH:MM>`, the time written as `StaffBookingList` writes
it. The next appointment is shape-valid by construction, so the time needs no fallback. A small
local formatter in `dashboard.tsx` does this rather than exporting `formatDateTime` from
`StaffBookingList.tsx`, which is out of scope. Alternative: the raw `YYYY-MM-DDTHH:MM`. Rejected:
staff would see two time formats on one page.

**One new capability, `dashboard-summary`.** `bookings-export` holds the CSV, the form and the
login route; the summary is a separate behaviour, and the "Download CSV" requirement there still
holds, with and without bookings.

## Risks / Trade-offs

- [The server's local time zone differs from the zone staff or agents are in] → `appointment_at` has
  no zone, and the intent fixes `now` as the server's local time, so "next appointment" is correct
  only when the server runs in the clinic's zone; otherwise the boundary shifts by the offset. Two
  `TZ` tests pin that the loader uses local time and not UTC; setting a clinic zone is a later
  change.
- [The loader depends on the clock] → tests use fake timers for the loader; the function takes
  `now` as an argument, so its tests need no clock.
- [Existing rows with odd `appointment_at`] → they count in the totals but are never the next
  appointment; the spec states it and a test pins it with a malformed value that sorts first and one
  that contains a valid date, so an unanchored pattern fails.
- [Three copies of the shape regex] → they can drift; a test feeds `summary.ts` a valid and several
  invalid values, so a drift in the summary's copy shows. Merging them is a later change that may
  touch the booking action.
- [`dashboard-link.test.tsx` mocks loader data without a `summary`] → the component would read
  `summary.total` of `undefined` and both tests crash; the group updates that fixture and keeps both
  titles and assertions, because the `bookings-export` spec requires the link with and without
  bookings. Its fixture uses camelCase fields that are not `BookingDetail`; the new tests use the
  real snake_case shape.
- [Mocking the collaborators in the loader test] → the loader test mocks `~/db.server` (it opens the
  on-disk database) and `~/utils/auth.server`'s `requireStaffAuth`, so it holds whether the check is
  a session or a token; it does not test authentication.
