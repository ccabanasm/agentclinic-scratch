# Proposal

## Why

Issue #37 is a test-coverage gap. The loader of the staff login route, `app/routes/dashboard_.login.tsx`, returns `null` for a visitor with no session, so the page renders, and redirects to `/dashboard` for a visitor who already has one. No test calls that loader: `app/test/dashboard-login-route.test.ts` only lists the files in `app/routes`, and `app/test/dashboard-login-action.test.ts` calls the `action`. Wrapping the loader in `requireStaffAuth` (which redirects every session-less visitor to `/dashboard/login`, so the login page would redirect to itself) or making it always return `null` leaves every test passing.

## What Changes

- In `app/test/dashboard-login-route.test.ts`, import `loader` from `~/routes/dashboard_.login` and add two tests: the loader returns `null` for a request with no cookie, and it returns a 302 redirect to `/dashboard` for a request carrying a cookie from `createStaffSession`.
- Show the no-cookie test fails when `await requireStaffAuth(request);` is added to the loader, and the cookie test fails when the loader always returns `null`, with throwaway edits to `app/routes/dashboard_.login.tsx` that are reverted and never committed.
- `specs/bookings-export/spec.md` ADDS the requirement "Signed-in staff skip the login page", with one scenario, so the cookie test backs a stated behaviour.
- The route, the main specs, `AGENTS.md` and `openspec/config.yaml` do not change. `CHANGELOG.md` gets one entry, `## <date> · fix-issue-37`, because AGENTS.md records each merged change.
- The pull request closes #37.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `bookings-export`: ADDS the requirement "Signed-in staff skip the login page": a request to `/dashboard/login` that carries a valid staff session gets a 302 redirect to `/dashboard`. The existing scenario "Anonymous GET of the login page" already states that an anonymous GET responds 200; the `null` loader is what lets it render, and the no-cookie test pins that at the loader. The new scenario states the signed-in redirect, which the cookie test pins.

## Impact

- One test file changed, `app/test/dashboard-login-route.test.ts`, plus one `CHANGELOG.md` entry; the route is touched only by throwaway edits.
- No runtime or user-visible change. A later edit that makes the loader demand a session, or stop redirecting a signed-in visitor, now fails a test.
