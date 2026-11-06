+++
globs = ["AGENTS.md", "app/routes/*.tsx"]
audience = ["implementer", "reviewer", "fixer", "planner"]
tags = ["agents-md", "routes", "rename"]
sources = [30]
recorded = 2026-11-06
+++

When a change renames, moves or deletes a file that AGENTS.md names, update the Layout section in the same change, not only the Current state paragraph. Agents are told to rely on that guide. In bookings-csv-export the login route moved from `dashboard.login` to `dashboard_.login` so the dashboard loader would stop wrapping it; Current state was edited, but Layout still listed `dashboard.login` as behind a session. An agent that trusts Layout looks for a file that no longer exists and may recreate it under the old name, which brings back the nesting under `dashboard.tsx` and the redirect to itself. A task that renames a route names the AGENTS.md line in its steps, and the reviewer greps the repository for the old name before approving.
