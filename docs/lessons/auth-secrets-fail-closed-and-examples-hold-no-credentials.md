+++
globs = [".env.example", ".gitignore", "app/utils/auth.server.ts"]
audience = ["implementer", "reviewer", "fixer", "planner"]
tags = ["security", "secrets", "environment", "session"]
sources = [20]
recorded = 2026-11-06
+++

A secret that guards staff data must fail closed. Three ways it did not here: `app/utils/auth.server.ts` signed sessions with a fallback secret published in the source, so a cookie signed with it passed `requireStaffAuth` and the export; `.env.example` shipped a working `EXPORT_TOKEN` and `SESSION_SECRET`, so a copy used unchanged was a credential anyone could read in the repository; and the start-up guard tested for `NODE_ENV === 'production'`, so `NODE_ENV=staging` still used the public fallback. Rules: allow a development fallback only when `NODE_ENV` is `development` or `test` and throw at load for every other value, keep secret variables empty in `.env.example` with a comment on how to generate one (`openssl rand -hex 32`), keep `.env` in `.gitignore` with `.env.example` tracked, and make a task that starts the server set its own throwaway values instead of relying on the example file. Test the refusal with `vi.resetModules` and a stubbed `NODE_ENV` for `production`, an unset value, and an unknown name such as `staging`.
