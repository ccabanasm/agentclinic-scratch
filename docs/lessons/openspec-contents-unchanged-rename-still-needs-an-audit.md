+++
globs = ["openspec/changes/**/tasks.md", "app/routes/*.tsx"]
audience = ["planner", "implementer", "reviewer"]
tags = ["openspec", "routes", "accessibility", "auth", "rename"]
sources = [30]
recorded = 2026-11-06
+++

A task that makes a page or handler reachable for the first time (a route rename, a removed redirect) must not say its contents stay unchanged and then skip them. Everything the old nesting hid is now live and gets reviewed as new code. In bookings-csv-export the login route rename exposed four defects that the 'unchanged' wording kept out of the plan: a server error that was not tied to the password field or announced, a page with no `<h1>`, an action that let an empty `STAFF_PASSWORD` sign anyone in, and secrets in `.env.example` that were now a working sign-in. Rules: when a task makes existing code reachable, add a sub-task to audit it against the project's conventions (one `<h1>` per page, labelled and announced field errors, an action that validates and fails closed, no credentials in examples), and drop the 'leave contents unchanged' constraint for those fixes or give each its own task and test.
