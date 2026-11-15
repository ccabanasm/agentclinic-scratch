+++
globs = ["openspec/changes/**/tasks.md"]
audience = ["planner", "reviewer"]
tags = ["openspec", "verification", "grep"]
sources = [63]
recorded = 2026-11-15
+++

A task that verifies source code with `grep` must be run against the file as it will look after a correct implementation, not only against the bug. A pattern that also matches text the change must leave alone (an error message, a comment, a log string) fails on correct code, and the implementer then reports a false failure or rewords text the design forbids changing. In fix-issue-35, task 1.2 said `grep -n NODE_ENV app/utils/auth.server.ts` must show matches only inside `isDevelopmentEnv()`, but the guard's error string `SESSION_SECRET must be set unless NODE_ENV is development or test` also matches and the design said not to change it. Rules: before writing the grep, run it on the current file and list every line it prints; match the exact access you want to confine (for example `process.env.NODE_ENV`, not `NODE_ENV`); and when other matches stay (messages, comments), name them in the task as expected. The check must still fail when the bug is present, as for any named test.
