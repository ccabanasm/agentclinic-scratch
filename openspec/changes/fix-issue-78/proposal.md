# Proposal

## Why

Issue #78 is a test-coverage gap left by `fix-issue-50`. The `dashboard-summary` requirement "Booking list has its own Bookings heading below the summary" says the level-2 "Bookings" heading sits "directly above the booking list". The two tests that cover the heading and the list in `app/test/dashboard-summary.test.tsx` only assert `heading.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING`, which is document order. An element placed between the heading and the list still passes: run in a scratch copy of the repository, with an `<hr />` between `<h2>Bookings</h2>` and `<StaffBookingList />` in `app/routes/dashboard.tsx`, all 9 tests of that file pass. The route and the requirement are correct today.

## What Changes

- In `app/test/dashboard-summary.test.tsx`, add `expect(heading.nextElementSibling).toBe(list)` to the two tests that render the heading and the list: "dashboard Bookings heading is a level-2 heading between the summary section and the booking list" (with bookings) and "dashboard keeps the Bookings heading when there are no bookings" (empty clinic). `list` is the mocked list, the paragraph "N bookings listed", already looked up in both. The existing assertions stay and the test names do not change.
- Show with a throwaway edit to `app/routes/dashboard.tsx` that puts an element between the heading and the list that both tests now fail, and that the same edit passes the unchanged tests. The edit is reverted and never committed.
- `app/routes/dashboard.tsx`, the specs, `AGENTS.md` and `openspec/config.yaml` do not change. `CHANGELOG.md` gets one entry, `## <date> · fix-issue-78`, because AGENTS.md records each merged change.
- The pull request closes #78.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The requirement "Booking list has its own Bookings heading below the summary" in `dashboard-summary` already states "directly above the booking list"; the tests under-pin it and its meaning does not change. The change sets `skip_specs: true` in `.openspec.yaml`, as `fix-issue-80`, `fix-issue-79` and `fix-issue-64` did for a change with no spec delta.

## Impact

- Two files touched for good: `app/test/dashboard-summary.test.tsx` (one added line in each of two tests) and `CHANGELOG.md` (one entry). `app/routes/dashboard.tsx` is touched only by throwaway edits.
- No runtime or user-visible change. A later edit that puts an element between the heading and the booking list now fails a test.
- The list is mocked in that file, so the assertion proves the route's structure: the heading's next element sibling is whatever the route renders for the list. It does not look inside the real `StaffBookingList`.
