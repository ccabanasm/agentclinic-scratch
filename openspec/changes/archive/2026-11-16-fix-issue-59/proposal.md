# Proposal

## Why

Issue #59 (a low, non-blocking plan-reviewer finding left open when PR #57 merged) points out that the `fix-issue-33` design's goal, "The login page has exactly one `h1`, its title", is not pinned by its spec or its tests. They only require a level-1 heading named "Staff Login", so a second `h1` with another name, for example `<h1>Welcome back</h1>` inside the article, would pass every test. The page is correct today: `app/routes/dashboard_.login.tsx` renders one `<h1>Staff Login</h1>`. The rule is stated in a design and enforced by nothing.

## What Changes

- The requirement "Staff login page has an h1 as its main heading" in the `bookings-export` capability now says the page has exactly one level-1 heading, and that heading is named "Staff Login". Its scenarios "Title is a level-1 heading" and "Heading stays after a failed login" say the same.
- In `app/test/dashboard-login-form.test.tsx`, the two tests for those scenarios count the level-1 headings (`getAllByRole("heading", { level: 1 })` has length 1) as well as checking the name, so a second `h1` of any name fails them.
- `CHANGELOG.md` records the change.

Out of scope: `app/routes/dashboard_.login.tsx` and every other app file stay as they are, since the route already holds the rule. The site header's `<h2>AgentClinic</h2>` in `app/components/NavDrawer.tsx` is not a level-1 heading and is not counted. Other pages get no such rule.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `bookings-export`: the requirement "Staff login page has an h1 as its main heading" is tightened from "a level-1 heading named Staff Login" to "exactly one level-1 heading, named Staff Login".

## Impact

- Spec: one requirement and two of its scenarios in `bookings-export`.
- Tests: `app/test/dashboard-login-form.test.tsx`, two existing tests tightened.
- Docs: `CHANGELOG.md` gains an entry.
- No change to routes, components, styles, the database, authentication or dependencies.
