+++
globs = ["openspec/changes/**/tasks.md"]
audience = ["planner", "reviewer", "implementer"]
tags = ["openspec", "verification", "docs"]
sources = [67]
recorded = 2026-11-16
+++

A task that edits prose (a lesson, a guide, a spec) must give the exact new sentence and verify it with a check that a wrong edit fails. In fix-issue-64, the plan checked a lesson edit with `grep -c 'fix-issue-33'`, which passes on any mention of the change, and with `grep -n 'entries below it'`, which prints the whole one-line paragraph whether the edit is right or wrong; it also said 'git diff showing the +++ header lines untouched', but `git diff` prints its own `+++ b/<path>` line for every file, so a changed `recorded` date would still pass. Rules: write the full new sentence in the task and check it with `grep -cF '<sentence>' <file>` printing 1; check that the removed wording is gone with `grep -cF '<old wording>' <file>` printing 0; count a phrase that must survive only as a quote with `grep -o '<phrase>' <file> | wc -l` equal to the expected number; and confine the change with `git diff -U0 <file>` showing only the expected hunk (for a one-line body, `@@ -9 +9 @@`). Do not leave a pass condition to the reader's judgement, such as 'may match only where the lesson quotes it'.
