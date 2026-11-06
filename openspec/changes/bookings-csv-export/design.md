# Design

## Context

- `getAllBookings()` in `app/db.server.ts` returns every booking joined with its agent, ailment
  and therapy names (`id`, `agent_name`, `ailment_name`, `therapy_name`, `appointment_at`,
  `status`), ordered by `appointment_at` ascending. The staff dashboard (`app/routes/dashboard.tsx`)
  renders it, and `StaffBookingList` depends on that order. A booking has no patient name or contact
  email anywhere (not in `db/schema.sql`, the booking form or `BookingDetail`).
- `appointment_at` is stored as a local ISO-like string such as `2026-05-01T14:00`, so it sorts
  correctly as text.
- Staff routes call `requireStaffAuth` in their loader and action (AGENTS.md). Resource routes in
  Remix are routes without a default component; the server answers them with that route's loader
  only.
- Existing tests are Vitest. Server-side ones use `// @vitest-environment node`; component tests mock
  collaborators with `vi.mock` (see `app/test/index.test.tsx`). Nothing imports `db.server.ts` in a
  test, because it opens the on-disk database.

## Goals / Non-Goals

**Goals:**
- A CSV builder that is a pure function of the booking rows, so its rows, quoting and line endings
  are tested without a database, a server or a clock.
- A route that stays a thin wrapper: read, build, set headers.

**Non-Goals:**
- No change to `getAllBookings()`, its ordering, `db/schema.sql` or the dashboard table.
- No patient name or contact email (see proposal.md; a later change).
- No filtering, paging, authentication scheme or spreadsheet-formula neutralising (see Risks).

## Decisions

**CSV builder in `app/utils/csv.ts`, no `.server` suffix.** It exports a function that takes the
`BookingDetail[]` and returns the CSV text: the header row, then the rows sorted by `appointment_at`
descending and `id` descending. It touches no database, so client-importable placement is harmless
and a test can import it directly. Alternative: inline the logic in the route; rejected because the
route module imports `db.server.ts`, which tests cannot load.

**Sorting happens in the builder, not in SQL.** The intent says to reuse `getAllBookings()`, and the
dashboard relies on its ascending order. Sorting a copy of the array inside the builder leaves both
untouched. Alternative: add an order parameter to `getAllBookings()`; rejected as a wider change to a
function the dashboard also uses. The sort compares the stored strings directly, which is correct
for the `YYYY-MM-DDTHH:MM` format; the id tie-break is numeric.

**Quoting rule.** A field is quoted when it contains `,`, `"`, `\r` or `\n`, with `"` doubled. Lines
end in CRLF, the last one included, per RFC 4180. Content type is `text/csv; charset=utf-8` and
there is no byte-order mark. Alternatives: LF endings (not RFC 4180) or a BOM for Excel (the
integration is a scheduled fetch, not a person double-clicking a file).

**`date` column is the stored `appointment_at` verbatim.** Not reformatted like the dashboard's
`YYYY-MM-DD HH:MM`, so the integration receives the unambiguous ISO-style value the database holds.

**Resource route `app/routes/dashboard.export[.]csv.tsx`.** The `[.]` escapes the dot so the URL is
`/dashboard/export.csv`. The module has a `loader` and no default export. The loader calls
`getAllBookings()`, passes the rows to the builder and returns a `Response` with the headers from
the spec. The filename date is `new Date().toISOString().slice(0, 10)`, which is UTC. The file name
sits under `dashboard.` like the other dashboard routes; the implementer must confirm in the build
that a request to this URL runs only this loader and not `dashboard.tsx`'s (which would redirect
to the login). If it does run it, rename the file to `dashboard_.export[.]csv.tsx`, which keeps the
URL and drops the nesting.

**"Download CSV" link is a plain `<a href="/dashboard/export.csv">` in `dashboard.tsx`**, above the
table and rendered whether or not there are bookings. A Remix `<Link>` would try client-side
navigation to a URL that has no UI. The browser's download behaviour comes from `Content-Disposition`.

**Tests.**
- `app/test/csv.test.ts` (node): the header row; a row's columns and order; newest first and the id
  tie-break; no bookings gives the header only; quoting of a comma, a double quote, a line feed and a
  carriage return; a plain field unquoted; CRLF endings.
- `app/test/dashboard-export.test.ts` (node): imports the route's `loader` with `~/db.server`
  mocked to return fixed rows, and checks status, `Content-Type`, the `Content-Disposition` filename
  with fake timers set to a UTC instant (including 23:30 UTC), and the body. It does not assert
  anything about requests without a session.
- `app/test/dashboard-link.test.tsx` (jsdom): renders the dashboard route with `@remix-run/react`
  and `StaffBookingList` mocked, in the pattern of `index.test.tsx`, and checks the "Download CSV"
  link and its `href`, with and without bookings.

## Risks / Trade-offs

- **The export route does not call `requireStaffAuth`.** This is a requirement taken from the
  intent: the spreadsheet integration cannot log in, and no token or other credential is asked for.
  It departs from the AGENTS.md rule that a staff route calls `requireStaffAuth` in its loader, and
  this design does not record it as a decision; code review may revisit the route. Effect: anyone
  who can reach the URL can read every booking's id, agent, ailment, therapy, appointment time and
  status. Today those fields name AI agents and carry no personal data. If a later change adds
  patient names or contact emails to the export, that data would be public too, and the access
  question should be settled before then. [Risk] → The change adds no credential and the tests do
  not pin the open access, so adding a check later (a session, a shared token) does not break them.
- **Spreadsheet formula injection.** A text value that begins with `=`, `+`, `-` or `@` is
  written as is and a spreadsheet may evaluate it. The values exported are agent, ailment and
  therapy names, which come from seed data, not from the booking form. [Risk] → Out of scope here;
  neutralise such values in a follow-up if those names ever become user-supplied.
- **Sorting by string.** Correct only while `appointment_at` keeps the `YYYY-MM-DDTHH:MM` shape the
  booking form writes. [Risk] → The builder's tests pin the order with that shape.
- **Full table on every fetch.** The export reads every booking each time. [Trade-off] → Fine at the
  clinic's size; paging or an `If-Modified-Since` check can follow if it grows.

## Open Questions

- Which file-name rule the implementer ends up with (`dashboard.export[.]csv.tsx` or
  `dashboard_.export[.]csv.tsx`) depends on the build check above. The URL, headers and tests are the
  same either way.
