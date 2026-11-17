# Design

## Context

`app/routes/dashboard.tsx` renders `<main>` with `<h1>Staff Dashboard</h1>`, the CSV link, a `<section>` holding `<h2>Clinic at a glance</h2>` and either `<p>No bookings yet.</p>` (when `summary.total === 0`) or the summary `<dl>`, then `</section>`, then `<h2>Bookings</h2>`, then `<StaffBookingList>`. The route is correct. See proposal.md for why the empty-clinic test under-pins it.

`app/test/dashboard-summary.test.tsx` renders the route in jsdom with `StaffBookingList` mocked to `<p>{n} bookings listed</p>`. Its tests sit outside any `describe`, so a test's full vitest name is its title alone. `renderWith` returns the render result, so `container` is available. The empty-clinic test, "dashboard keeps the Bookings heading when there are no bookings", asserts two orderings with `compareDocumentPosition`: "No bookings yet." before the heading, and the heading before "0 bookings listed". Its non-empty sibling, "dashboard Bookings heading is a level-2 heading between the summary section and the booking list", already takes `const section = container.querySelector("section") as HTMLElement` and asserts the section comes before the heading and does not contain it.

## Goals / Non-Goals

**Goals:**
- The empty-clinic test fails when the "Bookings" heading is inside the summary section, and still passes on the current route.

**Non-Goals:**
- Any change to `app/routes/dashboard.tsx` or to a spec. The `dashboard-summary` requirement and its scenario "Bookings heading stays when there are no bookings" already state the behaviour.
- Changing the non-empty test or any other test in the file.

## Decisions

- **Edit the existing empty-clinic test in place and keep its title.** The need is that this test asserts more, not a second test. Keeping the title keeps the `scripts/run-one-test.mjs` name stable. Alternative: add a new test, which leaves the weak test in place beside it.
- **Pin "not inside the section" with `expect(section).not.toContainElement(heading)`**, the idiom the sibling test uses, so the file has one way to say it. This is the assertion that fails on the mutation. `section.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING` cannot do it: for a descendant the DOM returns `CONTAINED_BY | FOLLOWING` (20), and `20 & 4` is truthy. The FOLLOWING check stays to match the sibling test; for an empty clinic, the existing "No bookings yet." ordering already catches a heading moved above the section. Alternative: `section.contains(heading)` is false, which is the same check without the jest-dom matcher and a second idiom.
- **Keep the existing "No bookings yet." ordering assertion** and add the section assertions beside it. It is still true, it covers the spec scenario's wording about the empty message, and removing it would loosen the test. Alternative: replace it with the section assertions alone.
- **Keep the heading-before-list assertion** against `getByText("0 bookings listed")`, the mocked list stand-in, as today.
- **Show the gap and the fix with throwaway edits to the route, never committed.** First, with the test unchanged, move `<h2>Bookings</h2>` into the `<section>` as its last child, after the `{summary.total === 0 ? … : …}` expression, and show the old test exits 0: that proves the gap. After the test is edited, the same edit must make the new test exit non-zero with the failure in `not.toContainElement`; moving the heading above the `<section>` must also fail it, at the "No bookings yet." ordering assertion. Each edit is reverted. Alternative: a committed mutation fixture, which the intent rules out.
- **No spec delta.** `.openspec.yaml` sets `skip_specs: true`, as `fix-issue-64` did.
- **Changelog entry.** `## <date> · fix-issue-79` with one bullet, copying the entry headed `## 2026-11-15 · fix-issue-33`, because AGENTS.md says `CHANGELOG.md` records each merged change.

## Risks / Trade-offs

- [A non-zero exit on a mutation could come from a misnamed test or a syntax error in the edit, not from the assertion] → Each mutation run follows a run of the same command on the unmutated route that exits 0, so the name is known to select one test, and the task requires the output to show the failed assertion on `toContainElement`, and `git diff -U0 app/routes/dashboard.tsx` to show the edit.
- [A leftover mutation in the route would ship] → The last task checks `git diff --stat main` together with `git status --short` and requires `app/routes/dashboard.tsx` absent from them.
- [Another `<section>` added above the summary would break `container.querySelector("section")`] → The sibling test already depends on it; this change adds none.
