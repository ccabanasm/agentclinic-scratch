# Design

## Context

`app/routes/dashboard.tsx` renders `<h2>Bookings</h2>` and then `<StaffBookingList bookings={bookings} />` as consecutive children of `<main>` (lines 72-73), after the summary `</section>`. `app/test/dashboard-summary.test.tsx` mocks `~/components/StaffBookingList` for the whole file as `<p>{bookings.length} bookings listed</p>`, so the list is one `<p>` in these tests, "1 bookings listed" or "0 bookings listed". The tests sit outside any `describe`, so a full vitest name is the title alone. See proposal.md for why the current assertions under-pin the requirement.

Run in a scratch copy of the repository before planning:
- With the existing tests and an `<hr />` added between the heading and the list, all 9 tests in the file pass. That is the gap.
- With `expect(heading.nextElementSibling).toBe(list);` added after the last `compareDocumentPosition` assertion of each of the two tests, both pass on the unmodified route and `npm run typecheck` exits 0.
- With the same assertions and the `<hr />` edit, the two tests fail with `AssertionError: expected <hr></hr> to be <p></p> // Object.is equality`, at `app/test/dashboard-summary.test.tsx:62:38` and `:78:38`; the other 7 tests pass.
- With the same assertions and the list wrapped as `<div><StaffBookingList bookings={bookings} /></div>`, the two tests fail with `AssertionError: expected <div><p></p></div> to be <p></p> // Object.is equality`, at the same lines.

## Goals / Non-Goals

**Goals:**
- Both the with-bookings case and the empty-clinic case fail when an element sits between the heading and the list.
- Evidence of that failure from a throwaway edit, reverted before anything is committed.

**Non-Goals:**
- Any change to `app/routes/dashboard.tsx`, `app/components/StaffBookingList.tsx` or a main spec under `openspec/specs/`.
- Rendering the real `StaffBookingList` here. `app/test/dashboard-headings.test.tsx` (`fix-issue-80`) does that for headings; adjacency to the real list's root (a `<div>` or a `<p>`) is not part of this change.
- Removing the document-order assertions; they also pin the order against the summary section and stay.

## Decisions

- **Add the assertion to the two existing tests rather than new tests.** Each already renders the right fixture, looks up `heading` and `list`, and asserts the neighbouring order; one line each is the smallest change and the test names stay, so `scripts/run-one-test.mjs` anchors still select one test. Alternative: two new tests named for adjacency, which would give the adjacency its own full vitest name but duplicate the fixtures.
- **Compare with `toBe(list)`, where `list` is the element from `screen.getByText("N bookings listed")`.** `toBe` is identity, so only the mocked paragraph itself passes; "is some paragraph" would pass a wrong neighbour. `nextElementSibling` skips text and comment nodes, which is right: the requirement is about elements. The assertion goes after the `compareDocumentPosition` one, so a heading that does not precede the list still fails first, on the older assertion.
- **The empty clinic's list is the mocked `<p>0 bookings listed</p>`.** "No bookings yet." belongs to the summary `<section>`, above the heading, so it is not the heading's neighbour and is not asserted here.
- **Show the failure with one throwaway edit, never committed:** `<hr />` between the heading and `<StaffBookingList />` in the route, checked with `git diff -U0`, run with `npx vitest run app/test/dashboard-summary.test.tsx`, reverted with `git checkout -- app/routes/dashboard.tsx`. A second edit wraps the list in a `<div>` and fails the same way; the scenarios say the list is the heading's next element, so that is intended. The first edit is also run against the unchanged tests, before adding the assertions, to show they pass; that is the gap. A non-zero exit alone does not show why, so the tasks read the `AssertionError` text. Alternative: a committed mutation fixture, which the intent rules out.
- **Spec delta.** The adjacency the new assertion pins, including that a wrapper around the list in the route breaks it, is written into both scenarios of "Booking list has its own Bookings heading below the summary" as a MODIFIED delta (`specs/dashboard-summary/spec.md`), so the test backs a scenario and not only the requirement's prose. The scenarios say the booking list is the next element after the heading, with no element between them; a `<div>` around the list is the next element instead of the list, so it violates them. The requirement text is unchanged, and `.openspec.yaml` does not set `skip_specs`. Alternative: keep `skip_specs: true` and rely on the requirement's "directly above", which leaves the wrapper rule stated only here.
- **Changelog entry.** `## <date> · fix-issue-78` with one bullet, copying the form of the entry headed `## 2026-11-15 · fix-issue-33`.

## Risks / Trade-offs

- [The mocked list is one `<p>`, the real list is a `<div>` or a `<p>`] → The test pins the route's structure, as the intent says; a wrapper added around the real list inside `StaffBookingList` is not caught here and stays out of scope.
- [A non-zero exit on a mutation could come from a misnamed test or a syntax error in the edit] → Each mutation is preceded by a run of the same command on the unmutated tree that exits 0, `git diff -U0` shows the edit, and the vitest output must show the `AssertionError` at the new assertion.
- [A leftover mutation would ship] → The last task checks `git status --short` and `git diff --stat origin/main` (the local `main` ref can be stale) and requires the route absent.
