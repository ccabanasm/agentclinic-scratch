# Design

## Context

`app/routes/dashboard_.login.tsx` renders `<main className="login-page"><article><h1>Staff Login</h1><form>…`, and no other `h1` is in that route. The site header's title is an `<h2>AgentClinic</h2>` in `app/components/NavDrawer.tsx`, and `app/root.tsx` has an `h1` only in its ErrorBoundary, so the served login page has one `h1`. The tests are the last three `it` blocks of `app/test/dashboard-login-form.test.tsx`, which render only the route in jsdom with `@remix-run/react` mocked to `useActionData`; the header and the ErrorBoundary are not in that DOM. See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- The rule "exactly one level-1 heading, named "Staff Login"" is stated by the spec and fails a test when a second `h1` of any name is added.

**Non-Goals:**
- Changing the route, the header or any style.
- A heading-count rule for the other pages.

## Decisions

- **Modify the existing requirement.** The requirement "Staff login page has an h1 as its main heading" already owns the login page's heading in `bookings-export`, so the delta restates it, with all three scenarios, and changes the wording of the requirement and of the two scenarios that name the `h1`. Alternative: an added requirement "exactly one h1", which would state the same rule in two places. The scenario "Title is not a level-2 heading" is restated unchanged, because a modified requirement carries the whole requirement.
- **Tighten the existing tests in place.** The tests "has a level-1 heading named Staff Login" and "keeps the level-1 heading after a failed login" gain `expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)` and keep the exact name check the tests have today, `expect(screen.getByRole("heading", { level: 1, name: "Staff Login" })).toBeInTheDocument()`, because `toHaveTextContent("Staff Login")` is a partial match that passes for `<h1>Staff Login Portal</h1>`. The first is renamed "has exactly one level-1 heading and it is named Staff Login", and the third "keeps exactly one level-1 heading after a failed login", so the titles say what they pin. Alternative: new tests beside the old ones, which leave two tests asserting one scenario.
- **Count in the route's rendered output.** That is the existing harness. The page's count is the same because the header uses an `h2`; the ErrorBoundary `h1` renders only in place of the route. Alternative: render `root.tsx` with the route, or count `<h1` in a production-build response; both add setup for a number the route test already gives, and the production-build check is not run because the route does not change.
- **Show the test can fail with a throwaway mutation.** The code is already correct, so the tightened tests pass on it. A task adds `<h1>Welcome back</h1>` inside the article (the issue's scenario), runs both tests and sees them fail, runs the old `getByRole` assertion form to see it pass (which is the gap), then reverts; it then renames the title to `<h1>Staff Login Portal</h1>`, sees both tests fail on the wrong name, reverts, and checks `git diff --stat`. Alternative: a stub component with two `h1` elements in the suite, which tests the stub and not the route.

## Risks / Trade-offs

- [The mutation is left in the route] → The task reverts it and `git diff --stat` must list only the test file, `CHANGELOG.md` and the change's own files.
- [A rename changes a test's full vitest name] → Tasks give the new full names, `staff login form <title>`, and the old names appear nowhere else (`grep -rn "has a level-1 heading named" app` finds none after the edit).
- [The count covers the route, not the whole document] → Accepted and stated in the Decisions; the header's `h2` and the ErrorBoundary's `h1` are outside what the test renders.
