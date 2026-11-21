# Design

## Context

`app/test/env-example.test.ts` starts with `// @vitest-environment node`, reads `.env.example` once into `lines`, and holds `describe("env example")` with `it.each(["STAFF_PASSWORD", "SESSION_SECRET", "EXPORT_TOKEN"])("%s is listed with no value")` and `it("real env file is git-ignored")`, which runs `git check-ignore -q .env`. `.gitignore` has `.env` on line 14, `.env.example` is tracked, and `git check-ignore -v .env .env.example` matches only `.env`. No spec in `openspec/specs/` mentions either file. See proposal.md for the three holes this change closes. The lesson `docs/lessons/auth-secrets-fail-closed-and-examples-hold-no-credentials.md` asks that every secret variable stay empty in `.env.example`, with `.env` in `.gitignore` and `.env.example` tracked, which is why `STAFF_PASSWORD` stays covered next to the two secrets the issue names.

Run in a throwaway copy of the repository before planning, with the test file below in place: all seven tests pass on the unmodified files and `npx tsc` exits 0. The mutation results are in the tasks.

## Goals / Non-Goals

**Goals:**
- A test that reads `.gitignore` and fails when it has no `.env` rule, even when git ignores `.env` through another file.
- Tests that fail when a rule ignores `.env.example` or when it is no longer tracked.
- A parser that reads a reformatted but valid line, and says the real value when a secret is set.
- Evidence of each failure from mutations that are never committed.

**Non-Goals:**
- Any change to `.env.example`, `.gitignore` or any source file, or to a main spec.
- Making the `.env` check immune to a developer's global ignore file: the textual `.gitignore` test is what pins the rule, and the `git check-ignore` test stays as the cross-check a human asked for.
- Parsing inline comments (`NAME= # note`): such a line reads as non-empty and fails, which is the safe direction.

## Decisions

- **Extend `app/test/env-example.test.ts`; add no file.** A human chose this. The existing tests keep their titles, so their full vitest names (`env example STAFF_PASSWORD is listed with no value`, `env example SESSION_SECRET is listed with no value`, `env example EXPORT_TOKEN is listed with no value`, `env example real env file is git-ignored`) do not change.
- **Do both for the ignore rule**: assert the textual rule in `.gitignore` and cross-check with `git check-ignore`, a human's decision. The textual test reads `.gitignore`, trims each line, and expects some line to be exactly `.env` or `/.env`; a commented `# .env` does not count. The existing `real env file is git-ignored` test stays as the cross-check and as it is.
- **The tracked half asks git, not a hand-rolled glob matcher.** A rule such as `.env*` followed by `!.env.example` is a valid way to keep the example file, and a text matcher would have to implement gitignore's precedence. Two tests: `git check-ignore --no-index -q .env.example` must exit 1 (`--no-index` is needed because plain `check-ignore` skips tracked files and would exit 1 for any tracked file), and `git ls-files --error-unmatch .env.example` must exit 0. A small helper `git(...args)` returns the exit status, with `-1` when git could not run, so a missing git binary fails the test and does not pass it. Alternative: one test with both checks, which would name two different defects the same way.
- **A stricter value parser.** `valuesOf(name)` matches each line against `^\s*(?:export\s+)?NAME\s*=(.*)$` (a commented line cannot match), trims the value, and removes one pair of empty quotes (`""` or `''`); it returns every assignment, so a second `EXPORT_TOKEN=change-me` below an empty one is caught. The test asserts `toEqual([""])`: listed exactly once, empty. A missing name gives `[]` and a set value gives `["change-me"]`, so the failure message shows what was wrong. Alternative: keep `startsWith`, which reads `export SESSION_SECRET=` as missing.
- **Lines are split on `/\r?\n/`** so a CRLF checkout does not leave a `\r` in a value.
- **New test names** (full vitest names, none a prefix of another): `env example gitignore has a rule for the real env file`, `env example example env file is not ignored by any gitignore rule`, `env example example env file is tracked by git`.
- **Mutations are demonstrated in the task's verification**, by editing the working tree, running the test to see it fail and restoring the files with `git checkout`; the `git rm --cached` case is restored with `git reset -q HEAD -- .env.example`. A global-ignore case needs no file edit: `GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.excludesFile GIT_CONFIG_VALUE_0=<file holding .env>` reaches git through `execFileSync`'s inherited environment. Nothing is committed.
- **What is new is stated honestly.** The emptiness checks for `EXPORT_TOKEN` and `SESSION_SECRET` and the `.env` ignore were already pinned by PR #30, and the mutations `EXPORT_TOKEN=change-me`, `SESSION_SECRET=any-long-random-string` and deleting the `.env` line already fail those tests. Only the `.gitignore` read, the not-ignored and tracked checks, and the parser are new coverage; the task text and the changelog say so.
- **Spec delta.** A new capability `repository-secrets`, `specs/repository-secrets/spec.md`, ADDS the requirements "The example env file lists every secret empty" (scenarios: secrets listed empty, a set value, a quoted empty value, a second assignment, an indented `export` line) and "The real env file is ignored and the example file is tracked" (scenarios: rules in place, a missing `.env` rule, a commented `# .env`, a `.env` rule supplied only by a global ignore file, a rule that ignores `.env.example`, `.env.example` untracked). Alternatives: add them to `staff-session`, which owns `STAFF_PASSWORD` and `SESSION_SECRET` but not the ignore rules or `EXPORT_TOKEN`; or keep `skip_specs: true`, which leaves each rule above to design.md alone. `skip_specs` is removed from `.openspec.yaml`, and task 1.1 names the scenario each test backs. **Changelog entry**, one bullet, in the form of the entry headed `## 2026-11-21 · fix-issue-23`.

## Risks / Trade-offs

- [The tests need a `git` binary and a `.git` directory] → The existing test already does; a missing git makes the helper return `-1`, which fails the new tests visibly. A tarball checkout would fail them, and that is accepted.
- [A developer's global or `.git/info/exclude` rule makes the `.env.example` check fail, or hides a missing `.env` rule from the cross-check] → The textual test covers the second case, shown with the `core.excludesFile` run; the first is unlikely and left out of scope.
- [A leftover mutation would ship] → The last task compares the working tree with `git diff --stat $(git merge-base origin/main HEAD)` together with `git status --short`, and requires `.env.example` and `.gitignore` absent from both, and the index unchanged for `.env.example`.
- [A non-zero exit could come from a misnamed test or a bad edit] → Each mutation is preceded by a run that exits 0, `git diff -U0` shows the edit, and the output must name the failing test and its assertion.
