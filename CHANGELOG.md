# Changelog

## 2026-11-15 · fix-issue-35

- The staff session cookie is now `Secure` whenever `NODE_ENV` is not `development` or `test`, the same rule the session-secret guard uses, so `staging` and unset `NODE_ENV` deployments no longer send it over plain HTTP. A non-development build must be served over HTTPS for staff sign-in to work in browsers that refuse a `Secure` cookie on plain HTTP.

## 2026-11-15 · fix-issue-35 · plan review fold · round 1

- f_01M7GS8C4KVEN861YA88MNPMHH_0 Medium · finding · `tasks.md`, group 1, task 1.2: the grep check is now `grep -n 'process.env.NODE_ENV' app/utils/auth.server.ts`, which must show `process.env.NODE_ENV` only inside `isDevelopmentEnv()`; the guard's error message and the comments keep mentioning `NODE_ENV`.
  Why: `grep -n NODE_ENV` always matches the throw on line 13 of `app/utils/auth.server.ts`, a string literal the design's Non-Goals forbid changing, so the old check failed on a correct implementation.
  Alternative not taken: rewording the error message so the plain `NODE_ENV` grep passes, which the design forbids.
- f_01M7GS8C4KVEN861YA88MNPMHH_1 Medium · finding · `tasks.md`, group 1, task 1.2: each of the five tests is now shown to fail under a plausible bug: `secure: process.env.NODE_ENV === "production"` fails `staging` and `unset`, `secure: true` fails `development` and `test`, and removing `secure` fails `production`; restoring `secure: !isDevelopmentEnv()` passes all five.
  Why: the `production`, `development` and `test` tests passed both before and after the fix, so nothing showed they could fail (lesson `openspec-named-tests-must-fail-on-a-plausible-bug`).
  Alternative not taken: keeping the single `=== "production"` mutation and trusting the design's statement of what the other three tests catch.

## 2026-11-15 · fix-issue-33

- The staff login page's title "Staff Login" is now an `h1`, so the page has a main heading like the site's other pages; the site header's `h2` is unchanged.

## 2026-11-08 · booking-summary

- The staff dashboard shows a "Clinic at a glance" section between the "Download CSV" link and the booking list: the total, the pending, confirmed and complete counts, the top therapy with its count and the next appointment, or "No bookings yet." when there are none.
- `summarizeBookings` in `app/utils/summary.ts` computes it from the bookings and `now`. The next appointment is the earliest open booking of the exact form `YYYY-MM-DDTHH:MM` at or after `now`, the lower id winning a tie; a booking with any other time still counts in the totals and the top therapy.
- `now` is the server's local time to the minute, not UTC, so "next appointment" is right when the server runs in the clinic's time zone.
- The database, the booking action, the CSV export and the status buttons are untouched.

## 2026-11-06 · bookings-csv-export

- Added `/dashboard/export.csv`, a resource route that returns every booking as CSV (`id`, `agent`, `ailment`, `therapy`, `date`, `status`), newest appointment first, quoted per RFC 4180, as an attachment named `bookings-<YYYY-MM-DD>.csv`. It serves a signed-in staff session or `Authorization: Bearer <EXPORT_TOKEN>` and answers anything else with 401. The builder is `app/utils/csv.ts`.
- The staff dashboard shows a "Download CSV" link to the export, with or without bookings.
- The booking action rejects an `appointmentAt` that is not `YYYY-MM-DDTHH:MM`, and the export prefixes a stored date of any other shape with `'`, so the `date` column cannot carry a spreadsheet formula.
- The booking form announces its field errors and caps the time input at a four-digit year.
- Renamed `app/routes/dashboard.login.tsx` to `dashboard_.login.tsx` so the login page is no longer wrapped by the dashboard loader and `/dashboard/login` answers 200. The login page announces its error, the login fails closed when `STAFF_PASSWORD` is unset or empty, the session secret has no fallback outside `development` and `test`, and `.env.example` holds no secret values.
- Out of scope: a patient name and a contact email column; the app stores neither.

## 2026-11-06 · bookings-csv-export · code review fold · round 4

- f_01M6SF7EVPZC50N0TYKY1XCBCN_0 Medium · finding · `app/routes/dashboard_.login.tsx`: a failed login marks the password field `aria-invalid`, points `aria-describedby` at the error's `id` and focuses the field.
  Why: the plain form reloads the page and leaves focus on `body`, so a screen reader user heard nothing about the failure. Tests in `app/test/dashboard-login-form.test.tsx`.
- f_01M6SFEYZ27DN6ADH5ZYEASZXN_0 Medium · finding · `app/routes/dashboard_.login.tsx`, `app/utils/auth.server.ts`: the login action compares through `isValidStaffPassword`, which is false when `STAFF_PASSWORD` is unset or empty.
  Why: with `STAFF_PASSWORD=` a POST of `password=` got a staff session. Tests in `app/test/dashboard-login-action.test.ts`.
- f_01M6SFEYZ27DN6ADH5ZYEASZXN_1 Medium · finding · `.env.example`: `STAFF_PASSWORD`, `SESSION_SECRET` and `EXPORT_TOKEN` are empty, with a comment to generate each with `openssl rand -hex 32`; task 3.5 exports throwaway values.
  Why: the published values were working credentials for anyone who copied the file. Test in `app/test/env-example.test.ts`.
- f_01M6SFEYZ27DN6ADH5ZYEASZXN_2 Medium · finding · `app/utils/auth.server.ts`: the development session secret is used only when `NODE_ENV` is `development` or `test`; every other value, including unset, throws at load without `SESSION_SECRET`.
  Why: `NODE_ENV=staging` signed and accepted cookies with the public `dev-secret-change-me`. Tests in `app/test/auth-session-secret.test.ts`.

## 2026-11-06 · bookings-csv-export · code review fold · round 3

- f_01M6SBPWSSKVD84Z4DRV8HR3E8_0 Medium · finding · `app/utils/auth.server.ts`: the development session secret is used only outside production; in production the module throws at load when `SESSION_SECRET` is unset or empty, so the server will not start.
  Why: a cookie signed with the public `dev-secret-change-me` and holding `{"staff":true}` got 200 from /dashboard/export.csv and /dashboard when production ran without `SESSION_SECRET`. Tests in `app/test/auth-session-secret.test.ts`.
  Alternative not taken: keeping the fallback and logging a warning, which still signs with a public value.

## 2026-11-06 · bookings-csv-export · plan review fold · round 2

- f_01M6S77P4CZ4A0VCGFVC4KN5AR_0 Medium · finding · tasks.md 3.5: the production-build check now copies `.env.example` to `.env` and starts the app with the file's values exported (`set -a; . ./.env; set +a; npm start`) before the `curl -i` checks.
  Why: `npm start` runs `remix-serve` (`package.json:9`) and nothing in the production path loads `.env`; without the export, the POST of the `.env` password returned 200 "Invalid password" with no redirect and no Set-Cookie, and with it returned 302 to /dashboard with a `staff_session` cookie.
  Alternative not taken: running `npm run dev` for the check, which is not the production build the task names.

## 2026-11-06 · bookings-csv-export · plan review fold · round 1 (questions answered by the reviewer's recommendation)

- f_01M6S6PRJZ41XBPA18BQZA54F6_0 High · finding · design.md Risks / Trade-offs: rewrote the formula-injection and string-sort risks to say `appointment_at` is user-supplied and is now validated in the booking action (new Decisions entry, tasks 3.1-3.2, spec requirement).
  Why: `app/routes/book.tsx:30, 46-51` checks only that `appointmentAt` is non-empty; an anonymous POST of `=HYPERLINK(...)` was exported as the first row.
  Alternative not taken: neutralising in the CSV builder, or leaving it for code review.
- f_01M6S6PRJZ41XBPA18BQZA54F6_1 High · finding · proposal.md What Changes: replaced "login is unchanged" with the rename of `dashboard.login.tsx` to `dashboard_.login.tsx`, with design, spec and tasks 3.3-3.5.
  Why: at HEAD `GET /dashboard/login` returned 302 to itself (curl exit 47) because the route is nested under `dashboard.tsx`; with the rename it returned 200.
  Alternative not taken: a separate change merged first, or shipping the link and recording the bug as a known issue.
- f_01M6S6PRJZ41XBPA18BQZA54F6_2 Medium · finding · tasks.md 2.2 (and spec, design): replaced the 23:30 UTC test with two tests that set `process.env.TZ`, east and west of UTC, and a check that they fail on local date getters.
  Why: a local-getter loader passed the near-midnight test under TZ=UTC, America/Sao_Paulo and America/New_York, the zones where CI is likely to run.
  Alternative not taken: keeping one near-midnight test and relying on the runner's time zone.
- f_01M6S6PRJZ41XBPA18BQZA54F6_3 Medium · finding · tasks.md 2.2 (and design Tests): the export route tests now mock `~/utils/auth.server` so `requireStaffAuth` resolves.
  Why: adding `await requireStaffAuth(request)` to the loader made a test of the planned shape fail; with the mock they stayed green.
  Alternative not taken: unmocked tests that call the loader with no session and expect 200.
- f_01M6S6PRJZ41XBPA18BQZA54F6_4 Medium · finding · tasks.md 1.3 and spec "Values are quoted per RFC 4180": added the test `csv export quotes a field containing a carriage return` and a carriage-return scenario.
  Why: a builder quoting on `/[,"\n]/` passed all ten named tests; `openspec/config.yaml` requires a test that fails without each stated behaviour.
  Alternative not taken: leaving carriage-return quoting covered by the rule text alone.
- f_01M6S6PRJZ41XBPA18BQZA54F6_5 Medium · finding · spec "Ties broken by id" (and tasks 1.3, design Tests): the scenario now uses ids 9 and 10 passed with id 9 first, and 1.3 confirms the test fails without a numeric tie-break.
  Why: with ids 3 and 5, a stable sort with no tie-break or a string comparison of ids still passed; only ascending 9 and 10 failed both.
  Alternative not taken: keeping ids 3 and 5 with an unspecified input order.
- f_01M6S6PRJZ41XBPA18BQZA54F6_6 Medium · finding · proposal.md Impact: replaced "not by this plan" with the entry written in task 4.3, dated the day the task is done; task 4.3 no longer says "date of the merge".
  Why: the proposal ruled out a changelog update that the former task 3.3 required, and the merge date is unknown to the implementer.
  Alternative not taken: deleting the changelog task on the assumption that the engine writes the entry at merge, which the reviewer did not establish.
- q_01M6S6PRJZ41XBPA18BQZA54F6_0 Medium · question · design.md Decisions: the booking action rejects any `appointmentAt` not matching `YYYY-MM-DDTHH:MM` with the existing field error; rows already stored are not cleaned.
  Why: the export's `date` column carries the stored value, so unvalidated input reaches the spreadsheet (`app/routes/book.tsx:30, 46-51`).
  Alternative not taken: prefixing a field that begins with `=`, `+`, `-`, `@`, tab or CR with `'` in the CSV builder; changing nothing and correcting the design's premise.
- q_01M6S6PRJZ41XBPA18BQZA54F6_1 High · question · proposal.md What Changes: the rename is part of this change, with a check that an anonymous GET of the login page returns 200.
  Why: the login page redirects to itself at HEAD, so staff cannot reach the new link through a browser.
  Alternative not taken: fixing it in a separate change merged first; shipping the link and recording the login bug as a known issue in design.md.

## 2026-04-26

- Implement Phases 4, 5, and 6: staff dashboard, agent appointments, polish
- Implement Phase 3: booking flow with form, action, and confirmation page

## 2026-04-25

- Implement Phase 2: content pages, navigation, SQLite, PicoCSS
- Changed roadmap.md and added changelog skill
- Ensure mobile first.
- Added test suite + some tests.
- Phase 1: Remix + Tailwind scaffold with layout components
- Added implementation specs
- Initial AgentClinic starting point with specs
