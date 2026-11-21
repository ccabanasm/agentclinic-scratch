# Design

## Context

The loader in `app/routes/dashboard_.login.tsx` is `if (await isStaffAuthenticated(request)) return redirect("/dashboard"); return null;`. `isStaffAuthenticated` reads the `Cookie` header; `requireStaffAuth` (same module, `app/utils/auth.server.ts`) throws `redirect("/dashboard/login")` when there is no staff session. See proposal.md for why the gap matters.

`app/test/dashboard-login-route.test.ts` starts with `// @vitest-environment node` and holds one test outside any `describe`, `staff login route is not nested under the dashboard route`; its full vitest name is its title. `app/test/dashboard-login-action.test.ts` already imports the same route's `action`, and `app/test/dashboard-export.test.ts` takes a session cookie with `(await createStaffSession("/dashboard")).headers.get("Set-Cookie")!.split(";")[0]` and casts the loader to `(args: LoaderFunctionArgs) => Promise<Response>`. Importing the route loads `auth.server.ts`; under vitest `NODE_ENV` is `test`, so the development session secret applies and no mock or env stub is needed.

Run in a throwaway copy of the repository before planning, with the two tests below added: both pass on the unmodified route, and `npm run typecheck` exits 0.
- With `await requireStaffAuth(request);` as the first line of the loader (and `requireStaffAuth` added to the import), `lets a visitor with no cookie see the login page` fails and the other two tests pass. The failure is not an assertion: the loader throws the 302 `Response`, which vitest prints as an object with `status: 302` and no `AssertionError` line, and the file summary reads `Tests  1 failed | 2 passed (3)`. `node scripts/run-one-test.mjs` on that test exits 1.
- With the loader reduced to `return null;`, `sends a signed-in staff member on to the dashboard` fails with `AssertionError: expected null to be an instance of Response`, and the no-cookie test still passes.

## Goals / Non-Goals

**Goals:**
- A test that fails when the loader demands a session from an anonymous visitor.
- A test that fails when the loader stops redirecting a signed-in visitor to `/dashboard`.
- Evidence of both failures from mutations that are never committed.

**Non-Goals:**
- Any change to the route.
- Pinning the cookie edge cases (a tampered or expired cookie). The loader only asks `isStaffAuthenticated`, which `auth` tests own.

## Decisions

- **Two tests in a new `describe("staff login loader")`**, added below the existing test, which stays untouched, so its full vitest name does not change. The full names are `staff login loader lets a visitor with no cookie see the login page` and `staff login loader sends a signed-in staff member on to the dashboard`; neither is a prefix of the other, so `run-one-test.mjs` selects one test each.
- **A local `callLoader(headers = {})` helper** in the test file: it builds `new Request("http://localhost/dashboard/login", { headers })` and calls the loader with `{ request, params: {}, context: {} }`, cast as in `dashboard-export.test.ts`, with return type `Promise<Response | null>`. Alternative: inline the request twice.
- **The cookie comes from the real `createStaffSession("/dashboard")`**, `Set-Cookie` cut at the first `;`, the two lines `dashboard-export.test.ts` uses. A hand-built string would not carry a valid signature. Alternative: a shared helper module, which touches other tests.
- **Assert the redirect as `toBeInstanceOf(Response)`, status `302` and `Location` `/dashboard`**, the shape `dashboard-login-action.test.ts` uses. The `instanceof` check comes first so a `null` result fails there, not on a property read of `null`.
- **Assert the anonymous case with `toBeNull()`**, because `null` is what makes the route render the 200 page.
- **Spec delta.** `specs/bookings-export/spec.md` ADDS the requirement "Signed-in staff skip the login page": the staff login page SHALL redirect a request carrying a valid staff session to `/dashboard` with status 302. Scenario: WHEN a client with a staff session requests `/dashboard/login`, THEN the response is a 302 redirect whose `Location` is `/dashboard`. `skip_specs` is not set in `.openspec.yaml`, and task 1.1 names the scenario each test backs: the no-cookie test backs "Anonymous GET of the login page", and the cookie test backs the new scenario.
- **Changelog entry**, one bullet, in the form of the entry headed `## 2026-11-21 · fix-issue-23`.

## Risks / Trade-offs

- [A leftover mutation would ship] → The last task compares the working tree with `git diff --stat $(git merge-base origin/main HEAD)` together with `git status --short` (a bare `main` or `origin/main` can move or lag), and requires the route absent from both.
- [Under the `requireStaffAuth` mutation the no-cookie test fails by a thrown `Response`, not by an assertion message] → The task requires the output to show `status: 302` in the thrown object and a non-zero exit from `run-one-test.mjs`, taken from a real run, and says not to expect an `AssertionError` for that mutation.
- [A non-zero exit could come from a misnamed test or a bad edit rather than the mutation] → Each mutation is preceded by a run of the same command that exits 0, and `git diff -U0` shows the edit.
