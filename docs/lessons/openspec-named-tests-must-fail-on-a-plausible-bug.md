+++
globs = ["openspec/changes/**/tasks.md", "openspec/config.yaml"]
audience = ["planner", "reviewer", "implementer"]
tags = ["openspec", "tests", "verification"]
sources = [2]
recorded = 2026-11-06
+++

When a task names a test, choose its fixture so that a plausible wrong implementation fails it, and say in the task how the test is shown to fail. A test that only passes on the happy shape proves nothing. Cases this project has hit in a plan: a tie-break test with ids 3 and 5 passes with no tie-break (stable sort) or with a string comparison, so use ids 9 and 10 in the order the broken code would keep; a near-midnight date test at 23:30 UTC passes on a runner at or west of UTC even when the code uses local date getters, so set `process.env.TZ` to one zone east and one west of UTC and restore it; a regex check tested with a formula, a date-less date and a valid date passes whether or not the regex is anchored, so add a formula that contains a valid date; a pending-only fixture passes a builder that drops other statuses; an in-place `sort` passes every test unless one asserts the input array's order. Every behaviour the spec states, including each status code and each quoting trigger (comma, double quote, line feed, carriage return), gets its own named test, and the task confirms the test fails when the behaviour is removed.
