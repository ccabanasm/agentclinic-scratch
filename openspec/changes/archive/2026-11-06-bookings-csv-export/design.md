# Design

## Context

- `getAllBookings()` in `app/db.server.ts` returns every booking joined with its agent, ailment
  and therapy names (`id`, `agent_name`, `ailment_name`, `therapy_name`, `appointment_at`,
  `status`), ordered by `appointment_at` ascending. The staff dashboard (`app/routes/dashboard.tsx`)
  renders it, and `StaffBookingList` depends on that order. A booking has no patient name or contact
  email anywhere (not in `db/schema.sql`, the booking form or `BookingDetail`).
- `appointment_at` is stored as a local ISO-like string such as `2026-05-01T14:00`, so it sorts
  correctly as text.
- `app/routes/dashboard.login.tsx` is nested under `dashboard.tsx`, whose loader calls
  `requireStaffAuth`, which redirects an anonymous request to `/dashboard/login`. At HEAD a request
  for the login page therefore redirects to itself and staff cannot sign in through a browser.
- The booking action (`app/routes/book.tsx`) checks only that `appointmentAt` is non-empty; the
  `datetime-local` input is the only thing that gives it the `YYYY-MM-DDTHH:MM` shape.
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
- No filtering, paging, per-client credentials or spreadsheet-formula neutralising in the CSV
  builder (see Risks).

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

**`date` column is the stored `appointment_at` verbatim when it has the shape.** Not reformatted like
the dashboard's `YYYY-MM-DD HH:MM`, so the integration receives the unambiguous ISO-style value the
database holds. A stored value that does not match `YYYY-MM-DDTHH:MM` (a row from before the booking
action checked the shape) is written with a leading `'`, so a spreadsheet reads it as text; a
conforming value never changes.

**Resource route `app/routes/dashboard.export[.]csv.tsx`.** The `[.]` escapes the dot so the URL is
`/dashboard/export.csv`. The module has a `loader` and no default export. The loader calls
`getAllBookings()`, passes the rows to the builder and returns a `Response` with the headers from
the spec. The filename date is `new Date().toISOString().slice(0, 10)`, which is UTC. The file name
sits under `dashboard.` like the other dashboard routes; the implementer must confirm in the build
that a request to this URL runs only this loader and not `dashboard.tsx`'s (which would redirect
to the login). If it does run it, rename the file to `dashboard_.export[.]csv.tsx`, which keeps the
URL and drops the nesting.

**`appointment_at` is validated in the booking action.** The action rejects an `appointmentAt` that
does not match `^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$`, with the existing field error ("Please choose a
date and time."), so the exported `date` keeps the shape the sort relies on and cannot begin with
`=`, `+`, `-` or `@`. Rows stored before this change are not deleted or rewritten; the CSV builder
prefixes their non-conforming `date` with `'` (see the `date` decision above). Alternatives: prefix
every field that begins with `=`, `+`, `-`, `@`, tab or CR (rejected: it alters values the
integration receives, and agent, ailment and therapy names are seed data, not user input); change nothing and leave it for code review (rejected: it would open a path
from an anonymous form into a spreadsheet).

**The login route is renamed to `app/routes/dashboard_.login.tsx`.** The trailing underscore drops
the nesting under `dashboard.tsx`, so the URL stays `/dashboard/login` and the page is no longer
wrapped by the dashboard's loader. The login route's loader does not change; its action now rejects an empty or missing password through `isValidStaffPassword` (constant-time, false when `STAFF_PASSWORD` is unset or empty) and its page announces the error (`aria-invalid`, `aria-describedby`, `autoFocus`). `.env.example` holds no secret values, and the session secret falls back to the public development value only when `NODE_ENV` is `development` or `test`. Without it,
staff could not reach the "Download CSV" link in a browser. Alternatives: fix it in a separate change
merged first (rejected: the link would be unreachable in the meantime and the fix is one rename); ship
the link and record the login bug as a known issue (rejected: the requirement's precondition, a
signed-in staff member, could not be met through the UI).

**"Download CSV" link is a plain `<a href="/dashboard/export.csv">` in `dashboard.tsx`**, above the
table and rendered whether or not there are bookings. A Remix `<Link>` would try client-side
navigation to a URL that has no UI. The browser's download behaviour comes from `Content-Disposition`.

**Tests.**
- `app/test/csv.test.ts` (node): the header row; a row's columns and order; newest first and the id
  tie-break (ids 9 and 10, passed with 9 first, so a missing or string-based tie-break fails);
  no bookings gives the header only; quoting of a comma, a double quote, a line feed and a carriage
  return; a plain field unquoted; CRLF endings.
- `app/test/dashboard-export.test.ts` (node): imports the route's `loader` with `~/db.server`
  mocked to return fixed rows and the real `~/utils/auth.server` (a staff cookie comes from
  `createStaffSession`), with `EXPORT_TOKEN` set and a bearer header on the requests, and checks
  status, `Content-Type`, the `Content-Disposition` filename with fake timers set to a UTC instant,
  and the body. Two tests set
  `process.env.TZ` (restored afterwards) to a zone east of UTC at 23:30 UTC and to a zone west of UTC
  at 00:30 UTC, so a loader that formats the date from local getters fails. Further tests
  cover access: no credential, a wrong token, a token of the wrong scheme, a token in the query
  string, `EXPORT_TOKEN` unset (an empty or `undefined` bearer value included) all get 401 and no
  CSV, while a correct token and a signed-in staff session get the CSV.
- `app/test/booking-form.test.tsx` (jsdom): `BookingForm` with a field error sets `aria-invalid` and
  `aria-describedby` on that control, links the `<small>` by `id`, focuses only the first invalid
  control, leaves other fields unmarked, and the time input has `max="9999-12-31T23:59"`.
- `app/test/book-action.test.ts` (node): calls the booking route's `action` with `~/db.server`
  mocked; a formula-shaped `appointmentAt` returns the field error and creates no booking, and a
  `YYYY-MM-DDTHH:MM` value creates one.
- `app/test/dashboard-login-route.test.ts` (node): the login route is a top-level route, not nested
  under `dashboard.tsx`. The anonymous GET returning 200 is checked against the production build in
  the tasks.
- `app/test/dashboard-link.test.tsx` (jsdom): renders the dashboard route with `@remix-run/react`
  and `StaffBookingList` mocked, in the pattern of `index.test.tsx`, and checks the "Download CSV"
  link and its `href`, with and without bookings.

## Risks / Trade-offs

- **The export route cannot use `requireStaffAuth`.** It redirects an anonymous request to the login
  page, and the spreadsheet integration cannot hold a session; a resource route also skips the
  parent `dashboard.tsx` loader, so without its own check the URL is open. The loader therefore
  serves a request only when `isStaffAuthenticated` is true (the Download CSV link) or the request
  carries `Authorization: Bearer <EXPORT_TOKEN>`; any other request, including every request when
  `EXPORT_TOKEN` is unset, gets 401 with `WWW-Authenticate: Bearer` and no redirect. The token is
  compared in constant time (`hasValidExportToken` in `app/utils/auth.server.ts`, which hashes both
  values before `timingSafeEqual`). The token travels in a header only: a token in the URL would end
  up in access logs. [Risk] → One shared secret for the integration; rotate it by changing the
  variable. If the integration's fetcher cannot set a header, a later change must pick another
  scheme. Adding patient names or contact emails to the export stays a separate change.
- **Spreadsheet formula injection.** Agent, ailment and therapy names come from seed data, but the
  `date` column is `appointment_at`, which the booking action stored unvalidated, so an anonymous
  POST to `/book` could place a value beginning with `=`, `+`, `-` or `@` in the export, where a
  spreadsheet may evaluate it. [Risk] → The booking action now rejects any `appointment_at` not in
  `YYYY-MM-DDTHH:MM` form (see Decisions). Bookings stored before this change are not rewritten, so the CSV builder writes a `date` that does not
  match that form with a leading `'`. It does not neutralise agent, ailment or therapy names; do that
  in a follow-up if they ever become user-supplied.
- **Sorting by string.** Correct only while `appointment_at` keeps the `YYYY-MM-DDTHH:MM` shape.
  Non-conforming values would also break the order (`=` sorts ahead of every date). [Risk] → The
  booking action enforces that shape for new bookings; the builder's tests pin the order with it.
  Rows stored before this change are not rewritten, so a non-conforming one can still sit out of
  order.
- **Full table on every fetch.** The export reads every booking each time. [Trade-off] → Fine at the
  clinic's size; paging or an `If-Modified-Since` check can follow if it grows.

## Open Questions

- Which file-name rule the implementer ends up with (`dashboard.export[.]csv.tsx` or
  `dashboard_.export[.]csv.tsx`) depends on the build check above. The URL, headers and tests are the
  same either way.
