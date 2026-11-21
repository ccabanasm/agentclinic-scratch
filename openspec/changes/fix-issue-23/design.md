# Design

## Context

`app/routes/dashboard.export[.]csv.tsx` builds every 401 in one place: `new Response("Unauthorized", { status: 401, headers: { "WWW-Authenticate": "Bearer", "Content-Type": "text/plain; charset=utf-8" } })`. The `bookings-export` requirement states the header; its `No credential` scenario says only "status 401 and the body holds no booking". In `app/test/dashboard-export.test.ts`, `describe("export route")` holds `it("refuses a request with no credential")`, whose full vitest name is `export route refuses a request with no credential`. It calls `callLoader({})` and asserts the status is 401, that `Content-Type` does not contain `text/csv`, and that the body does not contain `Claude-9000`. No test in the file reads `WWW-Authenticate`. See proposal.md for why that matters.

Run in a throwaway copy of the repository before planning, with the assertion added after the status check: the test passes with the route unchanged, and with the `"WWW-Authenticate": "Bearer", ` entry deleted from the loader it fails with `AssertionError: expected null to be 'Bearer'` at `app/test/dashboard-export.test.ts:72`, the new assertion line (the status assertion above it still passes).

## Goals / Non-Goals

**Goals:**
- A test that fails when the `WWW-Authenticate` header is missing, or not `Bearer`, on the no-credential 401.
- Evidence of that failure from a mutation that is never committed.

**Non-Goals:**
- Any change to the route.
- Asserting the header in the wrong-token, wrong-scheme, token-unset and query-string tests. The route builds all 401s in one place, so one assertion catches removal; the other paths could be pinned in a follow-up.
- A spec delta. The `No credential` scenario stays as it is, by a human's decision.

## Decisions

- **Add one line to the existing test**: `expect(response.headers.get("WWW-Authenticate")).toBe("Bearer");`, directly after the `status` assertion. `toBe` is exact, so a value changed to `Basic` also fails. Alternative: a new test for the header, which duplicates the request setup for one assertion.
- **Show the failure by deleting the header entry** from the loader's 401 headers, as the issue describes, run with `node scripts/run-one-test.mjs` and vitest directly for the failure text, then restore the route with `git checkout --`. Alternative: mutating the value, which the exact `toBe` also catches; not needed as the intent names removal.
- **No spec delta.** `.openspec.yaml` sets `skip_specs: true`.
- **Changelog entry**, one bullet, in the form of the entry headed `## 2026-11-18 · fix-issue-78`.

## Risks / Trade-offs

- [A leftover mutation would ship] → The last task checks `git diff --stat origin/main` (the local `main` ref can be stale) and `git status --short`, and requires the route absent from both.
- [A non-zero exit could come from a misnamed test or a bad edit rather than the assertion] → The mutation is preceded by a run of the same command that exits 0, `git diff -U0` shows the edit, and the vitest output must show the `expected null to be 'Bearer'` failure at the new assertion.
