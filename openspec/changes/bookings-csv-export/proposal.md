# Proposal

## Why

The clinic's spreadsheet integration needs the bookings in a machine-readable form, and the only
view of them today is the staff dashboard's HTML table. The integration fetches a URL on a schedule
and cannot log in, so it needs a plain CSV endpoint of its own, guarded by a shared secret.

## What Changes

- Add a resource route, `/dashboard/export.csv`, that returns every booking as CSV: one row per
  booking, newest first, with a header row. The columns are `id`, `agent`, `ailment`, `therapy`,
  `date` and `status`. It reads the bookings with the existing `getAllBookings()`.
- The response is `Content-Type: text/csv` and a `Content-Disposition` attachment named
  `bookings-<YYYY-MM-DD>.csv`.
- Values containing a comma, a double quote or a line break are quoted per RFC 4180.
- The export route checks access itself, because the integration cannot hold a session and a resource
  route does not run the dashboard's loader: it serves a request that carries a signed-in staff
  session or the shared secret `EXPORT_TOKEN` in an `Authorization: Bearer` header, and answers any
  other request with 401. The dashboard's loader and action are unchanged.
- Add a "Download CSV" link to the staff dashboard.
- Rename `app/routes/dashboard.login.tsx` to `dashboard_.login.tsx`: the login page is nested under
  `dashboard.tsx`, whose loader redirects an anonymous request to `/dashboard/login`, so at present
  the login page redirects to itself and staff cannot sign in through a browser or reach the new
  link. The URL stays `/dashboard/login`.
- The booking action rejects an `appointmentAt` that is not in `YYYY-MM-DDTHH:MM` form, with its
  existing field error. It stored any non-empty string, and the export's `date` column carries that
  value, so an anonymous visitor could otherwise place spreadsheet formulas in the export. Bookings
  stored before this change are not rewritten; the export writes the `date` of any whose time is not
  in that form with a leading `'`.
- The booking form announces its field errors (`aria-invalid`, `aria-describedby`, focus on the first
  invalid control) and caps the time input at a four-digit year, because the new date check makes
  its server-side error reachable from a browser.
- Add tests for the CSV rows, the quoting and the headers, for the export's access check, for the
  booking date check, for the form's error attributes and for the login route.
- **Out of scope:** the original request also named a patient name and a contact email column. The
  app stores neither (a booking holds only an agent, an ailment, a therapy, an appointment time and
  a status, and the booking form asks for nothing else), so this change exports the six fields that
  exist. Capturing a patient name and a contact email, and adding them to the export, is a separate
  later change.

## Capabilities

### New Capabilities

- `bookings-export`: the CSV export of all bookings for the spreadsheet integration: its URL, its
  columns, row order, quoting, response headers, the access check on it, the dashboard link to it, the shape of the
  appointment time the booking form accepts, the booking form announcing its errors, and the staff login page being reachable.

### Modified Capabilities

None. `openspec/specs/` holds no capabilities yet. The staff dashboard's table and status actions do
not change; the booking date check and the login route rename are specified in the
`bookings-export` delta, because the export depends on them.

## Impact

- New: `app/routes/dashboard.export[.]csv.tsx` (resource route, loader only) and
  `app/utils/csv.ts` (a pure CSV builder).
- Changed: `app/routes/dashboard.tsx` (the "Download CSV" link) and `app/routes/book.tsx` (the
  appointment time check), `app/components/BookingForm.tsx` (error attributes, `max`) and
  `app/utils/auth.server.ts` (`hasValidExportToken`), plus `EXPORT_TOKEN` in `.env.example`. Renamed: `app/routes/dashboard.login.tsx` to `dashboard_.login.tsx`.
  `app/db.server.ts`, `db/schema.sql` and `getAllBookings()` do not change.
- New tests under `app/test/` for the CSV rows, quoting and headers, the export access check, the booking
  date check, the form error attributes and the login route.
- No new dependencies. `CHANGELOG.md` gets an entry for this change in task 4.3, dated the day the
  task is done.
