# Proposal

## Why

The clinic's spreadsheet integration needs the bookings in a machine-readable form, and the only
view of them today is the staff dashboard's HTML table. The integration fetches a URL on a schedule
and cannot log in, so it needs a plain CSV endpoint of its own.

## What Changes

- Add a resource route, `/dashboard/export.csv`, that returns every booking as CSV: one row per
  booking, newest first, with a header row. The columns are `id`, `agent`, `ailment`, `therapy`,
  `date` and `status`. It reads the bookings with the existing `getAllBookings()`.
- The response is `Content-Type: text/csv` and a `Content-Disposition` attachment named
  `bookings-<YYYY-MM-DD>.csv`.
- Values containing a comma, a double quote or a line break are quoted per RFC 4180.
- The export route does not call `requireStaffAuth`, because the integration cannot log in. The
  rest of the staff dashboard (its loader, its action and its login) is unchanged. This departs
  from the project rule that staff routes call `requireStaffAuth`; see the Risks section of
  `design.md`.
- Add a "Download CSV" link to the staff dashboard.
- Add tests for the CSV rows, the quoting and the headers.
- **Out of scope:** the original request also named a patient name and a contact email column. The
  app stores neither (a booking holds only an agent, an ailment, a therapy, an appointment time and
  a status, and the booking form asks for nothing else), so this change exports the six fields that
  exist. Capturing a patient name and a contact email, and adding them to the export, is a separate
  later change.

## Capabilities

### New Capabilities

- `bookings-export`: the CSV export of all bookings for the spreadsheet integration: its URL, its
  columns, row order, quoting, response headers, and the dashboard link to it.

### Modified Capabilities

None. `openspec/specs/` holds no capabilities yet, and the staff dashboard's existing behaviour
(its table, its login, its status actions) does not change.

## Impact

- New: `app/routes/dashboard.export[.]csv.tsx` (resource route, loader only) and
  `app/utils/csv.ts` (a pure CSV builder).
- Changed: `app/routes/dashboard.tsx` (the "Download CSV" link). `app/db.server.ts`,
  `db/schema.sql` and `getAllBookings()` do not change.
- New tests under `app/test/` for the CSV rows, quoting and headers.
- No new dependencies. `CHANGELOG.md` is updated when the change merges, not by this plan.
