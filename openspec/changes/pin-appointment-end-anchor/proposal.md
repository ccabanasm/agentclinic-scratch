# Proposal

## Why

Issue #21: no test pins the end-of-string anchor (`$`) of `APPOINTMENT_AT_SHAPE`, the regex `/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/` that `app/routes/book.tsx` and `app/utils/csv.ts` each hold a copy of. Only the start anchor is covered: the formula `=2026-05-01T14:00` fails without `^`, but nothing fails without `$`. Run in a scratch copy of the repository, removing `$` from either file leaves `npm test` green. Without it in `book.tsx` the booking action accepts `2026-05-01T14:00,=cmd()` (it redirects with a 302 and calls `createBooking`), and without it in `csv.ts` the export writes `2026-05-01T14:00=1` with no leading `'`. `AGENTS.md` asks that every behaviour a spec states has a test that fails without it, and the two requirements below already state this behaviour.

## What Changes

- Add one test to `app/test/book-action.test.ts`, `rejects an appointment time with text after the date and time`: `callAction("2026-05-01T14:00,=cmd()")` returns the `appointmentAt` field error and `createBooking` is not called.
- Add one fixture row to the existing test `csv export prefixes a stored date that is not a plain date and time with an apostrophe` in `app/test/csv.test.ts`: a booking with id 5 and the stored date `2026-05-01T14:00=1`, expecting the `'` prefix.
- Show each new assertion fails when `$` is removed from its own regex, with throwaway mutations of `app/routes/book.tsx` and `app/utils/csv.ts` that are restored and never committed.
- `specs/bookings-export/spec.md` MODIFIES two requirements, "Booking appointment times keep the exported shape" and "One row per booking, newest first", each restated with its text unchanged and one new scenario for a valid date and time followed by text. No requirement changes its meaning: both already say a value that does not match the shape is rejected or prefixed.
- No source file changes: `app/routes/book.tsx`, `app/utils/csv.ts` and `app/utils/summary.ts` stay as they are. `CHANGELOG.md` gets one entry, because `AGENTS.md` records each merged change there.
- The pull request closes #21.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `bookings-export`: the requirements "Booking appointment times keep the exported shape" and "One row per booking, newest first" each gain a scenario for a value with trailing text. Their wording and meaning stay the same.

## Impact

- Two test files change, `app/test/book-action.test.ts` and `app/test/csv.test.ts`, plus one `CHANGELOG.md` entry. `app/routes/book.tsx` and `app/utils/csv.ts` are touched only by throwaway edits.
- No runtime or user-visible change. A later edit that drops `$` from either regex now fails a test.
- Out of scope: the third copy of the regex, in `app/utils/summary.ts`, is already pinned by `app/test/summary.test.ts` (its `unusual` list holds `2026-12-01T09:00:00`); and merging the three copies into one is a source change this issue does not ask for.
