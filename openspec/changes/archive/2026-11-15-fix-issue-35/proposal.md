# Proposal

## Why

Issue #35: the staff session cookie in `app/utils/auth.server.ts` gets the `Secure` flag only when `NODE_ENV` is exactly `production`, while the session-secret guard in the same file treats only `development` and `test` as development and refuses to start under any other value. A `staging` deployment, or one with `NODE_ENV` unset, therefore starts with a real `SESSION_SECRET` and then sends the staff session cookie over plain HTTP. Both choices should follow one rule: development means `development` or `test`, and everything else is not development.

## What Changes

- `app/utils/auth.server.ts` decides once whether the process is a development one (`NODE_ENV` is `development` or `test`) and uses that single predicate for both the session-secret fallback and the cookie's `Secure` flag. The cookie is `Secure` in every environment that is not development (production, staging, unset and any other value) and is not `Secure` under `development` and `test`.
- **BREAKING** for a non-development build served over plain HTTP, such as `npm start` (production) on `http://localhost`, or a `staging` deployment without TLS: a `Secure` cookie is refused by browsers that do not treat the origin as a secure context, so staff sign-in can appear to do nothing there. Serve such environments over HTTPS or run them with `NODE_ENV=development`. The secret guard's behaviour does not change.
- A new `staff-session` capability states the cookie's `Secure` rule with a scenario per `NODE_ENV` value, and tests in `app/test/auth-session-secret.test.ts` pin each one through the `Set-Cookie` header of `createStaffSession`.
- `CHANGELOG.md` records the change.

Out of scope: the cookie's other attributes (`HttpOnly`, `SameSite=Lax`, the 8-hour `Max-Age`, the name), the session secret guard's behaviour, the login route, `.env.example` and any deployment documentation (the repo has none for TLS).

## Capabilities

### New Capabilities

- `staff-session`: how the staff session cookie is issued. Nothing in `openspec/specs/` covers the staff session today (`bookings-export` owns the export and the login page's reachability and error announcement, not the cookie), and the cookie flags are a durable behaviour of their own that later requirements can join.

### Modified Capabilities

None.

## Impact

- Code: `app/utils/auth.server.ts` only (one helper, its two call sites).
- Tests: `app/test/auth-session-secret.test.ts` gains the cookie tests.
- Docs: `CHANGELOG.md` gains an entry.
- Behaviour: staging and unset-`NODE_ENV` deployments now send `Secure`; development, test and the existing production behaviour are unchanged.
- No change to routes, the database, dependencies or the other cookie attributes.
