# Proposal

## Why

Issue #79 is a test-coverage gap left by `fix-issue-50`. The `dashboard-summary` spec says the level-2 "Bookings" heading comes after the "Clinic at a glance" section, and for an empty clinic before the booking list. The empty-clinic test, "dashboard keeps the Bookings heading when there are no bookings", only asserts that the heading comes after the text "No bookings yet." and before "0 bookings listed". "No bookings yet." sits inside the summary `<section>`, so a heading moved into the section as its last child, after the empty message, still passes. The route is correct today; nothing would catch it if it regressed in the empty case.

## What Changes

- Tighten the one empty-clinic test in `app/test/dashboard-summary.test.tsx`, keeping its title: take `container` from `renderWith`, and assert that the level-2 "Bookings" heading comes after the summary `<section>`, is not inside it (`expect(section).not.toContainElement(heading)`, the idiom the non-empty sibling test already uses), and comes before the text "0 bookings listed". The existing "after the text 'No bookings yet.'" assertion stays beside them.
- Show the test fails when the heading is moved into the `<section>`, with a throwaway edit to `app/routes/dashboard.tsx` that is reverted and never committed.
- `app/routes/dashboard.tsx`, the specs, `AGENTS.md` and `openspec/config.yaml` do not change. `CHANGELOG.md` gets one entry, `## <date> · fix-issue-79`, because AGENTS.md records each merged change.
- The pull request closes #79.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The requirement "Booking list has its own Bookings heading below the summary" in `dashboard-summary` already states the behaviour, including the scenario "Bookings heading stays when there are no bookings"; the test under-pinned it and its meaning does not change. The change sets `skip_specs: true` in `.openspec.yaml`, as `fix-issue-64` did for a change with no spec delta.

## Impact

- Two files edited: `app/test/dashboard-summary.test.tsx` (one test) and `CHANGELOG.md` (one entry).
- No runtime or user-visible change. A later edit that puts the "Bookings" heading inside the summary section of an empty clinic now fails a test.
