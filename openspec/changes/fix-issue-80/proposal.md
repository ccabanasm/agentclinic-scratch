# Proposal

## Why

Issue #80 is a test-coverage gap left by `fix-issue-50`. The `dashboard-summary` spec says the staff dashboard has "exactly one heading named Bookings", at level 2. Two things leave that unproven. The mutations `fix-issue-50` ran against its tests never wrote `<h2>Bookings</h2>` twice, so nobody has seen "dashboard has exactly one heading named Bookings and it is level 2" fail on a duplicate. And every test that renders the dashboard mocks `StaffBookingList` to `<p>{n} bookings listed</p>`, so a second "Bookings" heading added inside the real list component would pass all of them. The route and the component are correct today.

## What Changes

- Show the existing test "dashboard has exactly one heading named Bookings and it is level 2" in `app/test/dashboard-summary.test.tsx` fails on a duplicate, with a throwaway edit to `app/routes/dashboard.tsx` that writes `<h2>Bookings</h2>` twice. The edit is reverted and never committed.
- Add `app/test/dashboard-headings.test.tsx`, a new file, with two tests that render `DashboardRoute` with the real `StaffBookingList` (no mock of it) and assert exactly one heading named "Bookings", at level 2: one for a non-empty list, one for an empty list. A new file, because `vi.mock` at file scope in `dashboard-summary.test.tsx` mocks the list for every test there.
- Show each new test fails when a throwaway `<h2>Bookings</h2>` is added to its branch of `app/components/StaffBookingList.tsx` (the table, the empty message), and when the route's heading is duplicated. Each edit is reverted and never committed.
- `app/routes/dashboard.tsx`, `app/components/StaffBookingList.tsx`, the specs, `AGENTS.md` and `openspec/config.yaml` do not change. `CHANGELOG.md` gets one entry, `## <date> · fix-issue-80`, because AGENTS.md records each merged change.
- The pull request closes #80.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The requirement "Booking list has its own Bookings heading below the summary" in `dashboard-summary` already states the behaviour, including the scenario "Bookings is the only heading of that name and is level 2"; the tests under-pin it and its meaning does not change. The change sets `skip_specs: true` in `.openspec.yaml`, as `fix-issue-79` and `fix-issue-64` did for a change with no spec delta.

## Impact

- Three files touched: `app/test/dashboard-headings.test.tsx` (new), `CHANGELOG.md` (one entry) and, as throwaway edits only, the route and the list component.
- No runtime or user-visible change. A later edit that adds a second "Bookings" heading to the route or to the list component now fails a test.
- `app/test/dashboard-link.test.tsx` mocks the list too, but tests the CSV link, not headings; it is out of scope.
