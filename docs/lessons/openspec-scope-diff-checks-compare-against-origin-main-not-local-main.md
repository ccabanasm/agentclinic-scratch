+++
globs = ["openspec/changes/**/tasks.md"]
audience = ["planner", "reviewer", "implementer"]
tags = ["openspec", "verification", "git", "scope-check"]
sources = [88]
recorded = 2026-11-18
+++

A task that checks scope with `git diff` must compare against a base that is the same on every checkout, and `main` is not one. In the factory's worktrees the local `main` ref can lag `origin/main`. In fix-issue-80, task 1.5 said `git diff --stat main -- app/routes/dashboard.tsx app/components/StaffBookingList.tsx app/test/dashboard-summary.test.tsx` prints nothing and that the full diff lists only three paths. In the plan worktree, with nothing implemented, local `main` was at 65e98a8 and `origin/main` at b710ad2. The command already printed two files from the merged fix-issue-50 and fix-issue-79, and `git diff --stat main` listed 51 files, so the check failed on a correct change. Rules: write the base as `origin/main` (or the plan commit's SHA when the plan branch is known), together with `git status --short` so staged and untracked files show; name the only paths allowed to appear; and before writing the check, run it on the unmodified tree and confirm it prints what the task says it prints. This replaces the `git diff --stat main` wording in openspec-every-verification-names-its-command-and-holds-on-broken-input; the rest of that lesson still applies.
