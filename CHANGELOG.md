# Changelog

## 2026-11-21 · pin-appointment-end-anchor

- `app/test/book-action.test.ts` now has a test that the booking action rejects `2026-05-01T14:00,=cmd()`, and `app/test/csv.test.ts` now expects the apostrophe prefix for the stored date `2026-05-01T14:00=1`; both fail when `$` is removed from `APPOINTMENT_AT_SHAPE` in `app/routes/book.tsx` or `app/utils/csv.ts`, so each end anchor is pinned on its own. Those two files and `bookings-export`'s requirements are unchanged in meaning (the spec gains a scenario for each).

## 2026-11-21 · fix-issue-28

- `specs/repository-secrets/spec.md` now states the rules for the example env file and the gitignore, and `app/test/env-example.test.ts` now also reads `.gitignore` for the `.env` rule, checks that `.env.example` is neither ignored nor untracked, and parses the secret lines more strictly (indented and `export` lines, quoted empty values, every assignment of a name); the emptiness and `.env` ignore checks were already there from PR #30, and `.env.example` and `.gitignore` are unchanged.

## 2026-11-21 · fix-issue-28 · plan review fold · round 2

- f_01M7YDD311TGPM8ATQACK0JY6Y_0 Medium · finding · `specs/repository-secrets/spec.md`, top: a `## Purpose` paragraph is added above `## ADDED Requirements`, stating that the repository publishes no working credential: `.env.example` lists the three secrets empty, `.gitignore` has its own `.env` rule, and `.env.example` stays tracked and un-ignored.
  Why: archiving writes the placeholder Purpose `TBD - created by archiving change fix-issue-28` into `openspec/specs/repository-secrets/spec.md`, and `openspec validate --all --strict` then fails with `Purpose section is still a placeholder` (`Totals: 3 passed, 1 failed`); `openspec/changes/archive/2026-11-08-booking-summary/specs/dashboard-summary/spec.md` carries its Purpose in the delta.
  Alternative not taken: none; leaving the Purpose to be written after the archive would need an edit to a main spec, which the factory does not make.

## 2026-11-21 · fix-issue-28 · plan review fold · round 1 · question answered by recommendation

- f_01M7YD5K1WJC9BDSAS9B423G2A_0 Medium · finding · `tasks.md`, task 1.2: three mutations are added, (h) a quoted empty `SESSION_SECRET=""` (passes, and fails with `expected [ '""' ] to deeply equal [ '' ]` once the `.replace` is removed), (i) a second `EXPORT_TOKEN=change-me` line (fails with `expected [ '', 'change-me' ] to deeply equal [ '' ]`) and (j) a commented `# .env` rule in `.gitignore`.
  Why: the planned `valuesOf` without its quote-stripping `.replace`, or with `find` instead of `flatMap`, still gave exactly the outputs of mutations (a)-(g); a scratch run of task 1.1's test file confirmed `Tests  7 passed (7)` for `SESSION_SECRET=""`, `Tests  1 failed | 6 passed (7)` for the duplicate (`Tests  7 passed (7)` with a `find`-based `valuesOf`), and two failures for `# .env`.
  Alternative not taken: none; the reviewer's (h) and (i) are applied as suggested, and (j) is added so the commented-rule scenario has a failing check.
- f_01M7YD5K1WJC9BDSAS9B423G2A_1 Medium · finding · `design.md`, Decisions; `proposal.md`, Capabilities; `tasks.md`, task 1.1; `specs/repository-secrets/spec.md`: the change now carries a new capability `repository-secrets` with two ADDED requirements, "The example env file lists every secret empty" and "The real env file is ignored and the example file is tracked", and a scenario for each rule; `skip_specs` is removed from `.openspec.yaml`, and task 1.1 names the scenario each test backs.
  Why: design.md stated `/.env` counts and `# .env` does not, `NAME=""` is empty and every assignment is collected, `.env.example` must be neither ignored nor untracked, while `openspec/specs/` and `openspec/config.yaml` name neither file; the lesson `docs/lessons/openspec-every-planned-behaviour-has-a-spec-scenario.md` asks an edge-case rule and a named test to have a scenario, and the `fix-issue-37` and `fix-issue-78` folds closed the same gap.
  Alternative not taken: keeping `skip_specs: true` with no delta.
- q_01M7YD5K1WJC9BDSAS9B423G2A_0 Medium · question · `design.md`, Decisions: "No spec delta" is replaced by "Spec delta", written as the reviewer's recommendation answered, with a new capability `repository-secrets`.
  Why: the ignore, tracking and empty-secret rules are behaviours the tests pin, so each is a requirement with a WHEN/THEN scenario.
  Alternative not taken: add the requirements to the existing `staff-session` capability, since `STAFF_PASSWORD` and `SESSION_SECRET` belong to it; or keep `skip_specs: true` and state in design.md that these are repository checks no spec covers.

## 2026-11-21 · fix-issue-37

- The two tests in `app/test/dashboard-login-route.test.ts` under `staff login loader` now call the loader of the staff login route, one for no cookie returning `null` and one for a `createStaffSession` cookie redirecting to `/dashboard`; the route is unchanged.

## 2026-11-21 · fix-issue-37 · plan review fold · round 1 · question answered by recommendation

- f_01M7YC2RD8E3J962HHSZ6MS5KQ_0 Medium · finding · `design.md`, Decisions; `proposal.md`, Modified Capabilities; `tasks.md`, task 1.1; `specs/bookings-export/spec.md`: the change now carries an ADDED `bookings-export` requirement, "Signed-in staff skip the login page", with the scenario "Signed-in staff member requests the login page" (a 302 redirect to `/dashboard`); `skip_specs` is removed from `.openspec.yaml`, and task 1.1 names the scenario each test backs.
  Why: `openspec/specs/bookings-export/spec.md:147-153` states only the anonymous 200 and the route file name, so the cookie test pinned a redirect no spec required (the test fails with `expected null to be an instance of Response` without the redirect line and with `expected 303 to be 302` for a 303); the lesson `openspec-every-planned-behaviour-has-a-spec-scenario` asks for a scenario for each named test.
  Alternative not taken: keeping `skip_specs: true` with no delta.
- q_01M7YC2RD8E3J962HHSZ6MS5KQ_0 Medium · question · `design.md`, Decisions: "No spec delta" is replaced by "Spec delta", written as the reviewer's recommendation answered.
  Why: the signed-in redirect is a behaviour a test pins, so it is a requirement with a WHEN/THEN scenario.
  Alternative not taken: keep `skip_specs: true` and say in design.md that the redirect is a convenience the test pins but no spec requires.

## 2026-11-21 · fix-issue-23

- The test `refuses a request with no credential` in `app/test/dashboard-export.test.ts` now asserts the `WWW-Authenticate: Bearer` header on the 401; the route is unchanged.

## 2026-11-18 · fix-issue-78

- The two tests in `app/test/dashboard-summary.test.tsx` that cover the level-2 "Bookings" heading and the booking list, with bookings and for an empty clinic, now assert the list is the heading's next element sibling, so an element between them fails; the route is unchanged.

## 2026-11-18 · fix-issue-78 · plan review fold · round 1 · question answered by recommendation

- f_01M7R8PMP6MEZGMNDP21EYN259_0 Medium · finding · `proposal.md`, Modified Capabilities; `design.md`, Decisions; `tasks.md`, tasks 1.2 and 1.3: the change now carries a MODIFIED `dashboard-summary` delta, `specs/dashboard-summary/spec.md`, whose two scenarios say the booking list is the next element after the "Bookings" heading, with no element between them; `skip_specs` is removed from `.openspec.yaml`, and the tasks name the scenario each test backs.
  Why: `openspec/specs/dashboard-summary/spec.md:112` and `:116` say only "before the booking list", the document order the old assertions already check, so the new `nextElementSibling` assertion backed no scenario; with the list wrapped in `<div>` both tests fail (`expected <div><p></p></div> to be <p></p>`, `app/test/dashboard-summary.test.tsx:62` and `:78`), a rule only design.md stated.
  Alternative not taken: keeping `skip_specs: true` and leaving the scenarios at "before".
- q_01M7R8PMP6MEZGMNDP21EYN259_0 Medium · question · `design.md`, Decisions: "No spec delta" is replaced by "Spec delta", written as the reviewer's recommendation answered, with the wrapper counted as a violation.
  Why: the lesson `docs/lessons/openspec-every-planned-behaviour-has-a-spec-scenario.md` asks an edge-case rule stated in design.md to be a scenario with WHEN/THEN lines.
  Alternative not taken: keep `skip_specs: true` and say in design.md that the requirement's "directly above" is the rule, a wrapper counts as a violation, and the scenarios stay at "before".

## 2026-11-18 · fix-issue-80

- Two tests in the new `app/test/dashboard-headings.test.tsx` render the dashboard with the real booking list, empty and not, and fail on a second heading named "Bookings" from the route or the list; the route and the list are unchanged.

## 2026-11-18 · fix-issue-80 · plan review fold · round 1

- f_01M7QPA7WJ07BK8JDM5K56BJPK_0 High · finding · `tasks.md`, group 1, task 1.5; `design.md`, Risks: the final diff checks now compare against `origin/main` instead of the local `main`, and the design names the same ref.
  Why: the local `main` is stale (65e98a8, not origin/main's b710ad2), so `git diff --stat main -- app/routes/dashboard.tsx app/components/StaffBookingList.tsx app/test/dashboard-summary.test.tsx` already printed two files from the merged fix-issue-50 and fix-issue-79, and `git diff --stat main` listed 51 files; `git diff --stat origin/main` lists only the four fix-issue-80 artifacts.
  Alternative not taken: comparing against the plan commit `b464461`, which is equivalent for the code paths but is a hash the implementer must know.

## 2026-11-17 · fix-issue-79

- The empty-clinic test of the dashboard's level-2 "Bookings" heading in `app/test/dashboard-summary.test.tsx` now asserts the heading is after the "Clinic at a glance" section, not inside it, and before the booking list; the route is unchanged.

## 2026-11-17 · fix-issue-79 · plan review fold · round 1

- f_01M7NQ95PFR8YN075QF290M24R_0 Medium · finding · `tasks.md`, group 1, task 1.3; `design.md`, Decisions: mutation (ii) now expects the failure at the first assertion, `empty.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING` (the heading precedes "No bookings yet."), and the design says the section-FOLLOWING check stays to match the sibling test while the "No bookings yet." ordering is what catches a heading moved above the section.
  Why: with the heading between the CSV link and `<section>` (`app/routes/dashboard.tsx:46-47`), it precedes the `<p>No bookings yet.</p>` inside the section (`:50`), so the first assertion throws and the section-FOLLOWING assertion never runs; in the empty case it is also implied by that ordering and `not.toContainElement`.
  Alternative not taken: dropping the section-FOLLOWING assertion, which is harmless and matches the sibling test at lines 58-60.

## 2026-11-16 · fix-issue-50

- The staff dashboard's booking list now sits under its own level-2 "Bookings" heading, after the "Clinic at a glance" section, so the page's outline names both parts; the `dashboard-summary` spec states it, and three tests in `app/test/dashboard-summary.test.tsx` pin it.

## 2026-11-16 · fix-issue-59

- The staff login page's requirement is now "exactly one level-1 heading, named "Staff Login""; two tests in `app/test/dashboard-login-form.test.tsx` count the level-1 headings, so a second `h1` or a renamed title fails them. The route is unchanged.

## 2026-11-16 · fix-issue-59 · plan review fold · round 1

- f_01M7JSB2T8NS4Y6S6GJYG6FGT1_0 Medium · finding · `tasks.md`, group 1, tasks 1.1 and 1.2; `design.md`, Decisions: the two tightened tests now keep the exact name check `getByRole("heading", { level: 1, name: "Staff Login" })` beside the count of 1, and task 1.2 adds a second temporary mutation, `<h1>Staff Login Portal</h1>`, on which both tests must fail.
  Why: the planned `toHaveTextContent("Staff Login")` is a partial case-sensitive match (`node_modules/@testing-library/jest-dom/README.md:982-983`), so it loosened the exact `name: "Staff Login"` check and passed a renamed title; the "Welcome back" mutation only added a second `h1`.
  Alternative not taken: `expect(h1s[0]).toHaveAccessibleName("Staff Login")`, which also matches exactly but adds a second way to state the name beside the existing `getByRole` form.

## 2026-11-16 · fix-issue-64

- The lesson `openspec-one-fact-one-wording-across-change-files` now asks a task that adds a changelog entry to name an existing entry by its heading as the form to copy, so a task no longer describes the form as "the entries below it" or "the newest entry".

## 2026-11-16 · fix-issue-64 · plan review fold · round 2

- f_01M7JG0HSN6GJ34STP4EW8KPRX_0 High · finding · `tasks.md`, group 1, tasks 1.1, 1.3 to 1.5: task 1.1 now gives the lesson's exact new closing sentence and verifies it with `grep -cF` printing 1, `grep -cF 'plain `## YYYY-MM-DD` heading'` printing 0 and `git diff -U0` showing the single hunk `@@ -9 +9 @@`; a new unticked task 1.4 adds the `## <date> · fix-issue-64` changelog entry; the verify task is now 1.5; task 1.3's `git status` allows the lesson file and `CHANGELOG.md`.
  Why: the round 1 commit (ccdd0c8) changed only `CHANGELOG.md`, `design.md` and `proposal.md`, so `tasks.md` still said "so that it also requires", kept "plain `## YYYY-MM-DD` heading" and had no task adding the entry that `design.md` calls task 1.4.
  Alternative not taken: editing the round 1 changelog entry instead, which would rewrite recorded history; the tasks are what was missing.
- f_01M7JFSQQ99CV86YVFSWZRWX9M_0 Medium · finding · `tasks.md`, group 1, task 1.1: the exact sentence describes the form as one bullet under a `## YYYY-MM-DD · <change>` heading with no fold suffix, and the words "plain `## YYYY-MM-DD` heading" are gone.
  Why: `grep -n '^## ' CHANGELOG.md` shows every one-change entry since 2026-11-06 with `· <change>`; only the 2026-04-25 and 2026-04-26 entries are bare dates. Round 1 recorded this edit but `tasks.md` never received it.
  Alternative not taken: keeping the "plain heading" clause beside the exemplar, which leaves two wordings of the heading in one lesson.
- f_01M7JFSQQ99CV86YVFSWZRWX9M_1 Medium · finding · `tasks.md`, group 1, task 1.1: the exact sentence includes "after confirming that heading exists in `CHANGELOG.md`", so the lesson carries the check `design.md` relies on.
  Why: no task put the existence check into the lesson, only task 1.2 checked the exemplar once.
  Alternative not taken: deleting the first clause of the design's stale-exemplar mitigation.
- f_01M7JFSQQ99CV86YVFSWZRWX9M_2 Medium · finding · `tasks.md`, group 1, tasks 1.1 and 1.2: the checks now fail on a wrong edit: the exact sentence counts 1, the old heading wording counts 0, and task 1.2 counts `entries below it` and `the newest entry` each equal to 1.
  Why: `grep -c 'fix-issue-33'` passes on any mention, and "may match only where the lesson quotes it" is a judgement; the lesson body is one line, so `grep -n` prints it whole.
  Alternative not taken: keeping the judgement-based check.
- f_01M7JFSQQ99CV86YVFSWZRWX9M_3 Medium · finding · `tasks.md`, group 1, new task 1.4: the change's own `## <date> · fix-issue-64` entry is now delivered by an unticked task; `proposal.md` and `design.md` already stated it in round 1.
  Why: AGENTS.md says `CHANGELOG.md` records each merged change, and no task made the entry.
  Alternative not taken: stating that a lesson-only change is exempt from the rule.

## 2026-11-16 · fix-issue-64 · plan review fold · round 1 (questions answered by the reviewer's recommendation)

- f_01M7JFSQQ99CV86YVFSWZRWX9M_0 Medium · finding · `tasks.md`, group 1, task 1.1: the lesson's new closing sentence now says the entry's form is one bullet under a `## YYYY-MM-DD · <change>` heading with no fold suffix, and drops the words "plain `## YYYY-MM-DD` heading"; `design.md` says the same.
  Why: `grep -n '^## ' CHANGELOG.md` shows every one-change entry since 2026-11-06 headed `## YYYY-MM-DD · <change>` (lines 3, 16, 20, 27); only lines 89 and 94 are bare dates, so the old clause contradicted the `fix-issue-33` exemplar.
  Alternative not taken: keeping the "plain heading" clause and only adding the exemplar, which leaves two wordings of the heading in one lesson.
- f_01M7JFSQQ99CV86YVFSWZRWX9M_1 Medium · finding · `tasks.md`, group 1, task 1.1: the lesson's sentence now includes "after confirming that heading exists in `CHANGELOG.md`", so the mitigation `design.md` relies on is in the lesson; the design points at task 1.1 for it.
  Why: `design.md` said the lesson tells the planner to check the named entry exists, but no task put that into the lesson.
  Alternative not taken: deleting the first clause of the design's stale-exemplar mitigation.
- f_01M7JFSQQ99CV86YVFSWZRWX9M_2 Medium · finding · `tasks.md`, group 1, tasks 1.1 and 1.2: task 1.1 gives the exact sentence and checks it with `grep -cF` printing 1 and `grep -cF 'plain `## YYYY-MM-DD` heading'` printing 0; task 1.2 counts `grep -o 'entries below it' ... | wc -l` and the same for `the newest entry`, each equal to 1.
  Why: the lesson body is one line, so `grep -c 'fix-issue-33'` and `grep -n 'entries below it'` could not tell a correct edit from one that only mentions the change or keeps the ambiguous wording as advice.
  Alternative not taken: keeping "may match only where the lesson quotes it", a reader's judgement rather than a check.
- f_01M7JFSQQ99CV86YVFSWZRWX9M_3 Medium · finding · `proposal.md`, What Changes, Impact; `design.md`, Non-Goals and Decisions; `tasks.md`, new task 1.4: the change now adds its own `## <date> · fix-issue-64` changelog entry with one bullet in the `fix-issue-33` form, through a new unticked task 1.4 (the old 1.4 is now 1.5); the proposal's "no CHANGELOG entry" is replaced.
  Why: AGENTS.md says `CHANGELOG.md` records each merged change and every archived OpenSpec change has an entry; the plan gave no exception.
  Alternative not taken: stating that a lesson-only change is exempt from AGENTS.md's rule.
- q_01M7JFSQQ99CV86YVFSWZRWX9M_0 Medium · question · `proposal.md`, What Changes: answered yes, so "No behaviour changes, so no CHANGELOG entry." is replaced by one entry, `## <date> · fix-issue-64`, with one bullet in the form of the `fix-issue-33` entry, because AGENTS.md records each merged change.
  Why: AGENTS.md line "`CHANGELOG.md` records each merged change, newest date first."
  Alternative not taken: No, keep the plan as written and say why lesson-only changes are exempt from AGENTS.md's rule.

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
