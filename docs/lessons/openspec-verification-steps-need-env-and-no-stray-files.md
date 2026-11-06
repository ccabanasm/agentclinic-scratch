+++
globs = ["openspec/changes/**/tasks.md", ".env.example"]
audience = ["planner", "implementer", "reviewer"]
tags = ["openspec", "tasks", "env", "production-build"]
sources = [2]
recorded = 2026-11-06
+++

A task that starts the production build must say how the environment gets in: `npm start` runs `remix-serve`, which does not read `.env`, so the staff password check answers 'Invalid password' unless the values are exported first (`set -a; . ./.env.example; set +a; npm start`). Do not tell the implementer to create `.env`: `.gitignore` has no rule for it, so `git add -A` would commit placeholder credentials. Export the values from `.env.example` instead, and give any file a task creates a cleanup step. A route that reads no environment variable needs no `.env` at all.
