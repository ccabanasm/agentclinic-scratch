# Proposal

## Why

Issue #28 is a test-coverage gap around `.env.example` and `.gitignore`. `app/test/env-example.test.ts` (added in PR #30) already pins that `STAFF_PASSWORD`, `SESSION_SECRET` and `EXPORT_TOKEN` have an empty value in `.env.example`, and that `git check-ignore -q .env` succeeds. It leaves three holes:

- It never reads `.gitignore`. `git check-ignore` also succeeds when the `.env` rule comes from `.git/info/exclude` or a global ignore file, so deleting the `.env` line from `.gitignore` passes on a machine that ignores `.env` elsewhere, and the next contributor's clone commits their `.env`.
- It never checks that `.env.example` stays tracked and un-ignored. A rule such as `.env*` added under `.env` keeps every current test green.
- Its parser, `line.startsWith("NAME=")`, reads an indented or `export NAME=` line as "not listed", so a reformatted file fails with a confusing message, and a quoted empty value `NAME=""` reads as non-empty.

## What Changes

- Extend `app/test/env-example.test.ts`; no new test file. The existing three `%s is listed with no value` tests and `real env file is git-ignored` stay, with the same full vitest names. The value parser becomes stricter: an optional leading `export`, whitespace around the name and the `=`, one pair of surrounding quotes removed, every assignment of the name collected, and the test asserts the collected values are exactly `[""]`.
- Add three tests: `.gitignore` has an active rule line `.env` or `/.env` (the file is read as text); `git check-ignore --no-index` exits 1 for `.env.example`, so no rule ignores it; `git ls-files --error-unmatch .env.example` exits 0, so it is tracked.
- Show each failure with throwaway edits to `.env.example` and `.gitignore` (and one `git rm --cached`), restored with `git checkout` or `git reset` and never committed.
- Already covered before this change, and not claimed as new: the emptiness of `EXPORT_TOKEN` and `SESSION_SECRET` and the `.env` ignore, both pinned by PR #30. New coverage is reading `.gitignore`, the `.env.example` not-ignored and tracked checks, and the stricter parser.
- No source file changes. The specs, `AGENTS.md` and `openspec/config.yaml` do not change. `CHANGELOG.md` gets one entry, `## <date> · fix-issue-28`, because AGENTS.md records each merged change.
- The pull request closes #28.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. No spec in `openspec/specs/` (`bookings-export`, `dashboard-summary`, `staff-session`) states a requirement about `.env.example` or `.gitignore`, and no requirement changes meaning. There is no spec delta, so the change sets `skip_specs: true` in `.openspec.yaml`, as `fix-issue-23`, `fix-issue-64` and `fix-issue-80` did.

## Impact

- One test file changed, `app/test/env-example.test.ts`, plus one `CHANGELOG.md` entry; `.env.example` and `.gitignore` are touched only by throwaway edits.
- No runtime or user-visible change. A later edit that publishes a value for a secret, drops the `.env` rule from `.gitignore`, ignores or untracks `.env.example` now fails a test.
- Out of scope: the `.env` check does not neutralise a developer's global ignore file, and `NAME= # note` (an inline comment) still reads as non-empty, which fails safe.
