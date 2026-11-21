# Proposal

## Why

Issue #23 is a test-coverage gap. The `bookings-export` requirement says a request to the export route with neither a staff session nor a valid `EXPORT_TOKEN` "SHALL get status 401 with a `WWW-Authenticate: Bearer` header and no CSV, not a redirect". The loader in `app/routes/dashboard.export[.]csv.tsx` sets that header, but no test in `app/test/dashboard-export.test.ts` reads it: deleting the header from the loader leaves every test passing, so a client that needs the header to learn the scheme could lose it unnoticed.

## What Changes

- In `app/test/dashboard-export.test.ts`, the test `export route refuses a request with no credential` also asserts that the response's `WWW-Authenticate` header is exactly `Bearer`.
- Show the test fails when the header is removed from the 401 response, with a throwaway edit to `app/routes/dashboard.export[.]csv.tsx` that is reverted and never committed.
- The route, the specs, `AGENTS.md` and `openspec/config.yaml` do not change. `CHANGELOG.md` gets one entry, `## <date> · fix-issue-23`, because AGENTS.md records each merged change.
- The pull request closes #23.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The requirement in `bookings-export` already states the header; the tests under-pin it and its meaning does not change. A human decided to leave the `No credential` scenario as it is, so there is no spec delta. The change sets `skip_specs: true` in `.openspec.yaml`, as `fix-issue-64` and `fix-issue-80` did.

## Impact

- One test file changed, `app/test/dashboard-export.test.ts` (one added line), plus one `CHANGELOG.md` entry; the route is touched only by a throwaway edit.
- No runtime or user-visible change. A later edit that drops or alters the header on the no-credential 401 now fails a test.
- The wrong-token, wrong-scheme, token-unset and query-string refusal tests still assert only the status; they are out of scope.
