+++
globs = ["vitest.config.ts", "openspec/changes/**/design.md"]
audience = ["planner", "implementer", "reviewer"]
tags = ["vitest", "timezone", "test-setup"]
sources = [43]
recorded = 2026-11-08
+++

A test that changes `process.env.TZ` at run time only works when each test file runs in its own process. Node applies a changed `TZ` in a process, not in a worker thread, so under vitest's `pool: 'threads'` the east-of-UTC and west-of-UTC cases fail even though the code is correct, and a reader may then 'fix' the code to make them pass. The project relies on vitest's default `forks` pool and `vitest.config.ts` sets none. Rules: a design that plans TZ-switching tests records this dependency in its risks; keep such a test file in a process (`// @vitest-pool forks` or a `poolMatchGlobs` entry) if the project's pool is ever changed; and when a TZ test fails under a new pool, check the pool before touching the code under test.
