# Design

## Context

`app/routes/book.tsx` line 17 and `app/utils/csv.ts` line 4 each define `APPOINTMENT_AT_SHAPE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/`. The book action tests it at line 32 and returns the field error "Please choose a date and time." without calling `createBooking`; `dateField` in `csv.ts` writes a stored date that does not match with a leading `'`. `app/utils/summary.ts` holds a third copy, already pinned by `app/test/summary.test.ts`. See proposal.md for why the end anchor needs a test.

`app/test/book-action.test.ts` mocks `~/db.server`, clears `createBooking` in `beforeEach`, and has `callAction(appointmentAt)` (a `URLSearchParams` body, so the comma in `2026-05-01T14:00,=cmd()` is encoded and arrives intact) and the constant `DATE_ERROR`. Its rejection tests are a formula, `=2026-05-01T14:00` (a valid date and time behind a leading `=`, which pins `^`) and `2026-05-01`; none has text after a valid prefix. `app/test/csv.test.ts` has the test `csv export prefixes a stored date that is not a plain date and time with an apostrophe`, with four fixtures (ids 1 to 4) and the exact ordered list of data lines; `byLatestThenHighestId` sorts the rows by a descending string comparison.

Run in a scratch copy of the repository before planning, with the two test changes below in place: `npx vitest run app/test/book-action.test.ts app/test/csv.test.ts` passes (18 tests) and `npx tsc --noEmit` exits 0. With `$` removed from `app/routes/book.tsx` only the new book-action test fails (`Tests  1 failed | 17 passed (18)`); with `$` removed from `app/utils/csv.ts` only the CSV test fails (`Tests  1 failed | 17 passed (18)`). The unmodified tests, without the new ones, pass in both mutated states, which is the gap.

## Goals / Non-Goals

**Goals:**
- A test that fails when `$` is removed from the regex in `book.tsx`, and a separate one that fails when it is removed from `csv.ts`, so each file's anchor has its own check.
- Fixtures that a plausible wrong implementation fails: a valid `YYYY-MM-DDTHH:MM` prefix followed by trailing text, because every shorter or differently-shaped fixture is rejected by the other parts of the regex.

**Non-Goals:**
- Any change to `app/routes/book.tsx`, `app/utils/csv.ts`, `app/utils/summary.ts` or a main spec.
- Merging the three copies of the regex into one shared constant; that is a source change the issue does not ask for.
- Pinning `summary.ts`; `app/test/summary.test.ts` already does (its `unusual` list holds `2026-12-01T09:00:00`, which would be picked as the next appointment if `$` were removed). This is read from the test, not from a mutation run.

## Decisions

- **One new test in `app/test/book-action.test.ts`, named `rejects an appointment time with text after the date and time`** (full vitest name `book action rejects an appointment time with text after the date and time`; no other test name begins with it). It calls `callAction("2026-05-01T14:00,=cmd()")` and uses the full `toEqual` with the `values` echo, as the first test does, so the field error, the echoed value and the absence of other errors are pinned; it then asserts `expect(createBooking).not.toHaveBeenCalled()`. Without `$` the action returns a 302 redirect to `/book/confirmation?id=42` instead, so the `toEqual` fails and `createBooking` would have been called. Alternative: `toMatchObject({ errors: { appointmentAt: DATE_ERROR } })`, as the two shorter tests do; it would not pin the echo.
- **One more fixture in the existing CSV test, not a new test.** The intent asks for a row in "the CSV test of a stored date that is not a plain date and time", and the test already asserts the whole ordered list. The fixture is `booking({ id: 5, appointment_at: "2026-05-01T14:00=1" })`, and its expected line is `5,Claude-9000,Token Anxiety,Context Window Expansion,'2026-05-01T14:00=1,pending`. It holds no comma, quote or line break, so `quoteField` leaves it alone and the line shows only the apostrophe. `=1` is the trailing text, so without `$` the value matches the regex and is written bare. Alternative: a separate test, which would fail under its own name, at the cost of repeating the fixture setup.
- **The new line goes between id 3's and id 4's lines.** The sort is a descending string comparison, and `2026-05-01T14:00=1` is longer than `2026-05-01T14:00` with the same prefix, so it sorts after it ascending and so before it in the export; `'`-prefixed values are only added when writing, so the comparison sees the stored text. The order becomes ids 2, 1, 3, 5, 4, which a run confirms.
- **Mutations are shown in the task's verification, by editing the working tree, running the tests, and restoring with `git checkout -- <file>`.** The command that removes `$` is `sed -i 's/{2}:\\d{2}\$\//{2}:\\d{2}\//' <file>`; `git diff -U0 <file>` must show exactly the one-line change from `...\d{2}$/;` to `...\d{2}/;`. The check `git diff -U0` passes on the correct code too, because it prints nothing until the mutation is made. Failure output is recorded from the real run; the output in the tasks comes from the scratch run described above.
- **Spec delta: MODIFIED, not ADDED and not `skip_specs`.** The wording of both requirements already covers trailing text ("does not match", "not of the form"), so their meaning is unchanged and each is restated whole with one new scenario, one for the book action (`Appointment time with text after a valid date and time`) and one for the export (`Stored time with text after a valid date and time`). A spec behaviour that a test pins needs a scenario (lesson `openspec-every-planned-behaviour-has-a-spec-scenario`), and the existing scenarios cover only a formula and a well-formed value, which a regex without `$` also satisfies. Alternative: `skip_specs: true`, which leaves the new tests without a scenario to back. Alternative: ADDED requirements, which would duplicate the existing ones.
- **Changelog entry** headed `## <date> · pin-appointment-end-anchor`, one bullet, in the form of the entry headed `## 2026-11-21 · fix-issue-28`.

## Risks / Trade-offs

- [A mutation left in place would ship a source change] → The last task compares the working tree with `git diff --stat $(git merge-base origin/main HEAD)` together with `git status --short`, and allows only the two test files, `CHANGELOG.md` and files under `openspec/changes/pin-appointment-end-anchor/`; `app/routes/book.tsx` and `app/utils/csv.ts` must not appear. Before relying on it, the task runs it on the unmodified tree.
- [A mutation `sed` that matches nothing would make the "fails" run meaningless] → Each mutation is preceded by `git diff -U0 <file>` showing the one-character removal, and the test run must exit non-zero and name the failing test.
- [The three regex copies can drift apart] → Accepted; each is now pinned by its own test, and merging them is a separate change.
