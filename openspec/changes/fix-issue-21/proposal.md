# Proposal

## Why

Issue #21 is a test-coverage gap. The booking action and the CSV export each decide whether an appointment time is "a plain date and time" with the same regex, `/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/`, defined as `APPOINTMENT_AT_SHAPE` in `app/routes/book.tsx` and in `app/utils/csv.ts`. Tests cover its start anchor (`=2026-05-01T14:00`), but none covers the end anchor `$`: deleting `$` from either regex leaves every test passing. A value such as `2026-05-01T14:00,=cmd()` would then be accepted by the book action, or exported without the leading apostrophe, which is the protection against spreadsheet formulas that the `bookings-export` requirements describe.

## What Changes

- In `app/test/book-action.test.ts`, a new test in `describe("book action")`, `rejects an appointment time with text after a valid date and time`, posts `2026-05-01T14:00,=cmd()` and expects the field error `Please choose a date and time.` to be returned, with the posted values echoed, and `createBooking` not to be called.
- In `app/test/csv.test.ts`, the test `csv export prefixes a stored date that is not a plain date and time with an apostrophe` gets one more row, `2026-05-01T14:00=1`, and expects it written as `'2026-05-01T14:00=1`.
- Show each new assertion fails when `$` is removed from its regex, with a throwaway edit that is reverted and never committed: one for `app/routes/book.tsx`, one for `app/utils/csv.ts`.
- `app/routes/book.tsx`, `app/utils/csv.ts`, the specs, `AGENTS.md` and `openspec/config.yaml` do not change. `CHANGELOG.md` gets one entry, `## <date> · fix-issue-21`, because AGENTS.md records each merged change.
- The pull request closes #21.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. `openspec/specs/bookings-export/spec.md` already states both behaviours: the requirement "Booking appointment times keep the exported shape" says the action rejects an `appointmentAt` that does not match `YYYY-MM-DDTHH:MM`, and "One row per booking, newest first" says a stored value not of that form is written with a leading `'`. Trailing text is "not of that form", so no requirement changes meaning; the tests under-pin them. The change sets `skip_specs: true` in `.openspec.yaml`, as `fix-issue-23` and `fix-issue-64` did.

## Impact

- Two test files change (`app/test/book-action.test.ts`: one test added; `app/test/csv.test.ts`: one row and one expected line added), plus one `CHANGELOG.md` entry. The two source files are touched only by throwaway edits.
- No runtime or user-visible change. A later edit that drops `$` from either regex now fails a test.
- A third copy of the regex, in `app/utils/summary.ts`, is out of scope: its end anchor is already pinned by `summarizeBookings never picks an appointment time that is not YYYY-MM-DDTHH:MM`, which includes `2026-12-01T09:00:00` (checked by a throwaway mutation: removing `$` there fails only that test).
