# Design

## Context

`app/utils/auth.server.ts` reads `NODE_ENV` in two places: `sessionSecret()` allows the public fallback secret only when it is `development` or `test`, and the cookie options set `secure: process.env.NODE_ENV === "production"`. Those are the only `NODE_ENV` reads in `app/`, `scripts/` and the Vite and package config (grep run for this plan). The cookie storage is built once, when the module loads, so both reads happen at import. The existing tests in `app/test/auth-session-secret.test.ts` rely on that: they stub `NODE_ENV` with `vi.stubEnv`, call `vi.resetModules()` and import the module again. `app/test/setup.ts` only imports jest-dom, so the tests set `NODE_ENV` themselves. The recorded lesson `auth-one-environment-predicate-for-secrets-and-cookie-flags` prescribes one predicate for every such choice. See proposal.md for why, and `specs/staff-session/spec.md` for the behaviour.

## Goals / Non-Goals

**Goals:**
- One predicate decides "development" for the secret fallback and the `Secure` flag, so the two cannot drift again.

**Non-Goals:**
- A setting to turn `Secure` off for a non-development environment served over HTTP, or a list of environments that get it. The settled answer for this change is the single predicate: not `development` and not `test` means `Secure`.
- Changing any other cookie attribute, the guard's error message or when it throws.

## Decisions

- **A module-private helper, called once per use.** Add `function isDevelopmentEnv(): boolean` in `auth.server.ts`, returning `NODE_ENV === "development" || NODE_ENV === "test"`. `sessionSecret()` uses it for the fallback and the cookie options use `secure: !isDevelopmentEnv()`. Alternative: a module-level `const isDevelopment`. It reads the same at import, but a function keeps the secret guard's current shape and leaves one place to change. The helper is not exported: nothing else needs it, and the file is the only `*.server.ts` that reads `NODE_ENV`.
- **`Secure` is the negation, not a second list.** Alternative: `secure: ["production", "staging"].includes(NODE_ENV)`, which would leave an unset or misspelt `NODE_ENV` without `Secure` while the guard still demands a secret. The negation fails closed the same way the guard does.
- **Tests read the `Set-Cookie` header of `createStaffSession`.** The header is what the browser sees. Cases go in `app/test/auth-session-secret.test.ts`, in the existing stub-and-reimport pattern, each with a real `SESSION_SECRET` where the environment is not development: `production`, `staging` and unset must contain `Secure`; `development` and `test` must not. The match is on the attribute, `/;\s*Secure\s*(;|$)/`, not on the substring, so a cookie value cannot satisfy it. The `staging` and unset tests fail on the current `=== "production"`; the `development` and `test` tests fail if the predicate is inverted or `secure` is set to `true`; the `production` test fails if `secure` is removed.
- **Spec in a new `staff-session` capability.** `bookings-export` owns the export and the login page's reachability, not the cookie. See proposal.md.
- **One task group.** The diff is a few lines in one file plus tests, so one group is one reviewable change.

## Risks / Trade-offs

- [A non-development build served over plain HTTP no longer keeps the staff cookie in browsers that need a secure context; Safari refuses it on `http://localhost`, while Chrome and Firefox treat localhost as secure (general knowledge, not checked in this repo)] → The `npm start` check in the tasks signs in with `curl` and reads the `Set-Cookie` header rather than relying on a browser; the CHANGELOG entry names the effect. Local development uses `npm run dev`, where `NODE_ENV` is `development` and the cookie is not `Secure`.
- [Unset `NODE_ENV` now gets `Secure`] → Intended: it matches the guard, which already requires a real secret there.
- [The predicate is read at import, so changing `NODE_ENV` after the module loads has no effect] → Same as the secret today; tests reload the module.
