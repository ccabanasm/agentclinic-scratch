# Tasks

## 1. CSV builder

- [ ] 1.1 Create `app/utils/csv.ts` exporting a function that takes `BookingDetail[]` and returns the CSV text: the header row `id,agent,ailment,therapy,date,status`, then one row per booking sorted by `appointment_at` descending with `id` descending as the tie-break (sort a copy; do not mutate the input), fields joined by commas, every line ended with CRLF, `date` being `appointment_at` verbatim. Verify with `npm run typecheck`.
- [ ] 1.2 Quote a field that contains `,`, `"`, `\r` or `\n` in double quotes, doubling inner double quotes, and leave other fields bare. Verify with the quoting tests in 1.3.
- [ ] 1.3 Add `app/test/csv.test.ts` (`// @vitest-environment node`) with tests titled `csv export writes the header row`, `csv export writes one row per booking with the six columns in order`, `csv export lists the latest appointment first`, `csv export breaks appointment ties by highest id first`, `csv export of no bookings is only the header row`, `csv export quotes a field containing a comma`, `csv export doubles quotes inside a quoted field`, `csv export keeps a line feed inside a quoted field`, `csv export does not quote a plain field` and `csv export ends every line with CRLF`. Verify each with `node scripts/run-one-test.mjs app/test/csv.test.ts "<test title>"`, and confirm the quoting tests fail when 1.2's quoting is removed.

## 2. Export route

- [ ] 2.1 Create the resource route `app/routes/dashboard.export[.]csv.tsx`: a `loader` and no default export, which calls `getAllBookings()`, builds the CSV with the 1.1 function and returns a `Response` with `Content-Type: text/csv; charset=utf-8` and `Content-Disposition: attachment; filename="bookings-<YYYY-MM-DD>.csv"` using the current UTC date. Verify with `npm run typecheck`.
- [ ] 2.2 Add `app/test/dashboard-export.test.ts` (`// @vitest-environment node`), mocking `~/db.server` to return fixed rows and using fake timers for the date, with tests titled `export route sets the text/csv content type`, `export route names the attachment after the UTC date`, `export route uses the UTC date near midnight` (23:30 UTC) and `export route body is the CSV of getAllBookings`. Do not assert anything about requests with or without a staff session. Verify each with `node scripts/run-one-test.mjs app/test/dashboard-export.test.ts "<test title>"`.
- [ ] 2.3 Confirm that a request to `/dashboard/export.csv` runs only the export loader and not the loader in `dashboard.tsx`: run `npm run build`, start the app with `npm run dev` (`.env` copied from `.env.example`) and fetch the URL with `curl -i`, checking for a 200 with the two headers and the CSV body, not a redirect to `/dashboard/login`. If it redirects, rename the file to `dashboard_.export[.]csv.tsx` and repeat. Verify by the `curl` output and a passing `npm run build`.

## 3. Dashboard link and changelog

- [ ] 3.1 Add a plain `<a href="/dashboard/export.csv">Download CSV</a>` to `app/routes/dashboard.tsx`, above `StaffBookingList` and shown whether or not there are bookings; leave the loader, the action and `requireStaffAuth` calls there as they are. Verify with `npm run typecheck` and the test in 3.2.
- [ ] 3.2 Add `app/test/dashboard-link.test.tsx` in the pattern of `app/test/index.test.tsx` (mock `@remix-run/react`'s `useLoaderData` and `~/components/StaffBookingList`) with tests titled `dashboard shows a Download CSV link to the export` and `dashboard shows the Download CSV link with no bookings`. Verify each with `node scripts/run-one-test.mjs app/test/dashboard-link.test.tsx "<test title>"`.
- [ ] 3.3 Add a `CHANGELOG.md` entry for the change under the date of the merge, newest date first. Verify by reading the file.
- [ ] 3.4 Run the project's full verification: `npm run typecheck`, `npm test` and `npm run build` all pass.
