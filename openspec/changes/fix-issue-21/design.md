# Design

## Context

`app/routes/book.tsx` (line 17) and `app/utils/csv.ts` (line 4) each define `const APPOINTMENT_AT_SHAPE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;`. The book action uses it to set `errors.appointmentAt = "Please choose a date and time."`; the CSV `dateField` uses it to write a non-matching stored date with a leading `'`. See proposal.md for why the end anchor needs a test. The `bookings-export` requirements already state both behaviours, so there is no spec delta.

The existing tests, read before planning:

- `app/test/book-action.test.ts` mocks `~/db.server` (`createBooking` returns 42, cleared in `beforeEach`) and has a helper `callAction(appointmentAt)` that posts agent 1, ailment 2, therapy 3. `describe("book action")` holds a formula, `=2026-05-01T14:00` (start anchor), `2026-05-01` (no time part) and an accepted `2026-05-01T14:00`. None has text after a valid date and time.
- `app/test/csv.test.ts` has the top-level test `csv export prefixes a stored date that is not a plain date and time with an apostrophe`, with four rows (a formula, `@SUM(1+1)`, `=2026-05-01T14:00`, a valid date) compared to the full ordered list of data lines. No row has text after a valid date and time.

Run in the working tree before planning, with both tests written as designed below and then reverted: both pass with the sources unchanged (`Tests  18 passed (18)` for the two files). With `$` deleted from `app/routes/book.tsx` the whole suite gives `Tests  1 failed | 138 passed (139)`, the one failure being the new book test, whose first throwing assertion is `expect(result).toEqual({` (`AssertionError: expected Response { status: 302, … Location: '/book/confirmation?id=42' … } to deeply equal { …(2) }`): the action redirected, so the booking was created. With `$` deleted from `app/utils/csv.ts` the suite gives `Tests  1 failed | 138 passed (139)`, the one failure being the extended CSV test, whose first throwing assertion is `expect(dataLines(csv)).toEqual([` (`AssertionError: expected [ …(5) ] to deeply equal [ …(5) ]`). Neither mutation fails any other test, `app/test/summary.test.ts` included, which uses its own copy of the regex. Removing `$` from the third copy, `app/utils/summary.ts` line 3, fails only `summarizeBookings never picks an appointment time that is not YYYY-MM-DDTHH:MM`, so that copy is already pinned.

## Goals / Non-Goals

**Goals:**
- A test that fails when `$` is removed from the book action's regex, and a test that fails when `$` is removed from the CSV regex, each with a fixture that has a valid date and time followed by extra text.
- Evidence of both failures from mutations that are never committed.

**Non-Goals:**
- Any change to `app/routes/book.tsx` or `app/utils/csv.ts`, including merging the three copies of the regex into one.
- A test for the copy in `app/utils/summary.ts`, which a test already pins.
- A spec delta: no requirement changes meaning.

## Decisions

- **Book test: a new `it` beside the existing rejection tests**, named `rejects an appointment time with text after a valid date and time` (full vitest name `book action rejects an appointment time with text after a valid date and time`), placed directly before `accepts a YYYY-MM-DDTHH:MM appointment time`. It calls `callAction("2026-05-01T14:00,=cmd()")`, asserts the result `toEqual({ errors: { appointmentAt: DATE_ERROR }, values: { agentId: "1", ailmentId: "2", therapyId: "3", appointmentAt: "2026-05-01T14:00,=cmd()" } })` and `expect(createBooking).not.toHaveBeenCalled()`. The fixture is a valid date and time followed by a comma and a formula, so a regex without `$` accepts it, and the first sibling, which starts with `=`, would not catch that. Alternative: `toMatchObject` on the error only, like the three sibling tests; the full `toEqual` follows the first test in the file and also pins the echoed values, at no extra cost.
- **CSV test: one more row in the existing test**, `booking({ id: 5, appointment_at: "2026-05-01T14:00=1" })`, as the intent asks. The expected line is `5,Claude-9000,Token Anxiety,Context Window Expansion,'2026-05-01T14:00=1,pending`. The value holds no comma, quote or line break, so `quoteField` leaves it unquoted. Rows sort newest first by string comparison of `appointment_at`, so the new row, which is greater than `2026-05-01T14:00`, sits between the `=2026-05-01T14:00` row (id 3) and the valid row (id 4); that order was confirmed by running the test. Alternative: a separate test, which would run alone with `run-one-test.mjs` but duplicates the row set; the existing test already is the one for non-plain dates, and its full name is its title.
- **Show each failure by deleting `$` from the regex**, with `sed` on line 17 of `app/routes/book.tsx` and line 4 of `app/utils/csv.ts`, run with vitest directly for the failure text and with `node scripts/run-one-test.mjs` for the exit code, then restore each file with `git checkout --`. Alternative: committing a script that runs the mutations; the intent says they are throwaway.
- **No spec delta.** `.openspec.yaml` sets `skip_specs: true`, so the specs artifact is skipped.
- **Changelog entry**, one bullet, in the form of the entry headed `## 2026-11-18 · fix-issue-78`.

## Risks / Trade-offs

- [A leftover mutation would ship] → The last task checks `git diff --stat $(git merge-base origin/main HEAD)` (a fixed base: local `main` can lag and `origin/main` can move) together with `git status --short`, names the only paths allowed, and requires an empty `git diff` for the two source files.
- [A non-zero exit could come from a misnamed test or a bad edit rather than the assertion] → Each mutation is preceded by a run of the same command that exits 0, `git diff -U0` shows the edit is the one deleted `$`, and the vitest output must show the failure at the new assertion with exactly one failing test.
- [The CSV expected list could be written in the wrong order] → The order comes from a run of the test, not from reading the sort.
- [The CSV test, being one test, stops at its first failing assertion] → It has one `toEqual` on the whole list, so the new row's missing apostrophe is the failure that shows; no earlier assertion in that test can fail under the planned mutation.
