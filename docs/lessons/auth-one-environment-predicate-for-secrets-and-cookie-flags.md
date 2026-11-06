+++
globs = ["app/utils/auth.server.ts", "app/test/auth-session-secret.test.ts"]
audience = ["implementer", "reviewer", "fixer"]
tags = ["auth", "session", "cookie", "node-env"]
sources = [30]
recorded = 2026-11-06
+++

Decide once whether the process is a development one, and use that single predicate for every environment-dependent security choice in `app/utils/auth.server.ts`: the session secret fallback, the cookie's `Secure` flag and any later one. Do not write `NODE_ENV === 'production'` for one and `development or test` for another. In bookings-csv-export the secret guard was fixed to throw for every NODE_ENV except `development` and `test`, but the cookie still got `Secure` only when NODE_ENV was exactly `production`, so a `staging` deployment with a real secret sent the staff session over plain HTTP. When fixing one such check, grep the file for `NODE_ENV` and fix them all together. Test each with a stubbed `NODE_ENV` of `production`, `staging` and unset, and assert `Secure` in the `Set-Cookie` of `createStaffSession` for the non-development ones.
