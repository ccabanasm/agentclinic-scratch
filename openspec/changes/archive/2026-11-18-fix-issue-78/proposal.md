# Proposal

## Why

Issue #78 is a test-coverage gap left by `fix-issue-50`. The `dashboard-summary` requirement "Booking list has its own Bookings heading below the summary" says the level-2 "Bookings" heading sits "directly above the booking list". The two tests that cover the heading and the list in `app/test/dashboard-summary.test.tsx` only assert `heading.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING`, which is document order. An element placed between the heading and the list still passes: run in a scratch copy of the repository, with an `<hr />` between `<h2>Bookings</h2>` and `<StaffBookingList />` in `app/routes/dashboard.tsx`, all 9 tests of that file pass. The route and the requirement are correct today.

## What Changes

- In `app/test/dashboard-summary.test.tsx`, add `expect(heading.nextElementSibling).toBe(list)` to the two tests that render the heading and the list: "dashboard Bookings heading is a level-2 heading between the summary section and the booking list" (with bookings) and "dashboard keeps the Bookings heading when there are no bookings" (empty clinic). `list` is the mocked list, the paragraph "N bookings listed", already looked up in both. The existing assertions stay and the test names do not change.
- Show with a throwaway edit to `app/routes/dashboard.tsx` that puts an element between the heading and the list that both tests now fail, and that the same edit passes the unchanged tests. The edit is reverted and never committed.
- `app/routes/dashboard.tsx`, the main specs under `openspec/specs/`, `AGENTS.md` and `openspec/config.yaml` do not change; the change carries one spec delta, for `dashboard-summary`. `CHANGELOG.md` gets one entry, `## <date> · fix-issue-78`, because AGENTS.md records each merged change.
- The pull request closes #78.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dashboard-summary`: MODIFIED "Booking list has its own Bookings heading below the summary". The requirement text is unchanged. In "Bookings heading sits between the summary and the list", the last line becomes "**AND** it comes after the heading "Clinic at a glance" and its section, and the booking list is the next element after it, with no element between them". In "Bookings heading stays when there are no bookings", the THEN line ends "... and directly before the booking list's empty message, with no element between them". A list wrapped in another element in the route is not the heading's next element, so it breaks both scenarios. The delta `specs/dashboard-summary/spec.md` carries the whole requirement, and `.openspec.yaml` no longer sets `skip_specs`.

## Impact

- A spec delta for `dashboard-summary` (`openspec/changes/fix-issue-78/specs/dashboard-summary/spec.md`), which tightens the wording of two scenarios and adds no behaviour the route lacks.
- Two files touched for good: `app/test/dashboard-summary.test.tsx` (one added line in each of two tests) and `CHANGELOG.md` (one entry). `app/routes/dashboard.tsx` is touched only by throwaway edits.
- No runtime or user-visible change. A later edit that puts an element between the heading and the booking list now fails a test.
- The list is mocked in that file, so the assertion proves the route's structure: the heading's next element sibling is whatever the route renders for the list. It does not look inside the real `StaffBookingList`.
