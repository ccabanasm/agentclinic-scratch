+++
globs = ["openspec/changes/**/tasks.md", ".env.example"]
audience = ["planner", "implementer", "reviewer"]
tags = ["openspec", "env", "verification"]
sources = [30]
recorded = 2026-11-06
+++

A task that starts the production build must say how the environment gets in. `npm start` runs `remix-serve`, which does not read `.env`, and the app refuses to load without `SESSION_SECRET` unless NODE_ENV is `development` or `test`. `.env.example` holds no values, so sourcing it does not start the app: `set -a; . ./.env.example; set +a; npm start` exits 1 with 'SESSION_SECRET must be set'. Have the task export throwaway values for `STAFF_PASSWORD`, `SESSION_SECRET` and `EXPORT_TOKEN` (for example `openssl rand -hex 32`) in the same shell before `npm start`, and not create a `.env` for verification. Give any other file the task creates a cleanup step. A route that reads no environment variable needs none of this. Never tell an implementer to copy credentials out of the example file.
