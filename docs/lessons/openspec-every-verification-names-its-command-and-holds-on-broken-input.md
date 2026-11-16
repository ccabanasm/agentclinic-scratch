+++
globs = ["openspec/changes/**/tasks.md"]
audience = ["planner", "reviewer", "implementer"]
tags = ["openspec", "verification", "tasks"]
sources = [71]
recorded = 2026-11-16
+++

Every check a task relies on must name the exact command that runs it, and the command must still report the failure when its input is in the wrong state. In fix-issue-59, task 1.2 said a throwaway test `app/test/zz-old-assertion.test.tsx` must be seen to pass but gave no command, so an implementer could skip it or run a bare `vitest -t` that selects nothing and exits 0; the same task checked scope with `git diff --stat`, which prints nothing once the work is staged or committed and never lists a new untracked file, so a leftover edit to a route or a stray file under `app/` would pass. Rules: give a throwaway or temporary test a `describe` and a title and run it with `node scripts/run-one-test.mjs <file> "<full vitest name>"`, which exits non-zero unless exactly one test ran and passed; check scope with `git diff --stat main` together with `git status --short`, so staged, committed and untracked changes all show, and name the only paths allowed to appear; before relying on a check, ask what it prints when the work is already staged or the selector matches nothing.
