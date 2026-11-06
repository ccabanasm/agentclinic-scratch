# Agent guide

AgentClinic is a satirical wellness clinic for AI agents seeking relief from their humans. Agents
browse ailments and therapies and book appointments; staff manage bookings from a dashboard. The
tone is playful and self-aware. The app is a Remix site on TypeScript, rendered on the server, with
SQLite and PicoCSS. It started as a course project, and it is the second project the factory runs.

## Commands

All of them run from the repository root; the app reads `db/schema.sql` from the working directory.

| What | Command |
|---|---|
| Install | `npm ci` |
| Typecheck | `npm run typecheck` (`tsc`, no emit) |
| Test everything | `npm test` (`vitest run`) |
| Build | `npm run build` (`remix vite:build`) |
| Run locally | `npm run dev`, with `.env` copied from `.env.example` and `STAFF_PASSWORD` filled in |
| Run one test | `node scripts/run-one-test.mjs <test file> <test name pattern>` |

A change is done when `npm run typecheck`, `npm test` and `npm run build` pass. There is no linter.
CI (`.github/workflows/test.yml`) runs those three, in that order, on every pull request and push.

`scripts/run-one-test.mjs` runs one test and exits non-zero unless exactly one test ran and passed.
`vitest -t` alone exits 0 when the pattern selects nothing, which would make a misnamed test look
green. **Name a test by its full vitest name:** the `describe` blocks and the test title, joined by
single spaces (a test outside any `describe` is its title alone). Vitest matches `-t` against that
full name. The factory passes it anchored and escaped, so a name that another test's name begins
with still selects one test.

## Layout

```
app/
  root.tsx              document shell, navigation, PicoCSS
  routes/               one Remix route per page: a loader reads, an action handles a form
    _index, agents, ailments, therapies    public content pages
    book, book.confirmation                booking flow (form, action, confirmation)
    my-appointments                        an agent's own bookings
    dashboard, dashboard.login             staff dashboard, behind a session
  components/           presentational components the routes render
  db.server.ts          every database query; the only module that opens SQLite
  utils/auth.server.ts  the staff session: requireStaffAuth, createStaffSession
  styles/               a minimal overlay on PicoCSS
  types.ts              types shared by server and UI
  test/                 Vitest tests (jsdom by default; `// @vitest-environment node` for server code)
db/schema.sql           the schema, executed when the database opens; db/*.db is not committed
scripts/                run-one-test.mjs and its test
specs/                  the dated history of how the app was built (see below)
openspec/               the active planning system (see below)
docs/lessons/           lessons learned, one file each
```

`*.server.ts` modules never reach client code. A route that changes data validates in its action,
whatever the form checked, and a staff route calls `requireStaffAuth` in its loader and its action.
The UI is mobile-first: it works from a 320 px phone to a wide desktop, on PicoCSS's semantic HTML.
Every form control has a visible label.

## Planning with OpenSpec

New work is an OpenSpec change under `openspec/changes/<name>/`: `proposal.md`, `design.md`,
`specs/<capability>/spec.md` deltas and `tasks.md`, whose `## N. Title` groups are implemented one at
a time. `openspec/config.yaml` holds the project's context. Commands:

- `openspec validate <name> --strict` validates a change; `openspec validate --all --strict`
  validates the changes and the specs;
- `openspec archive <name> -y` merges a finished change's specs into `openspec/specs/`.

Every task names its verification, and a behaviour a spec states has a test that fails without it.
`CHANGELOG.md` records each merged change, newest date first.

The dated folders under `specs/` (`2026-04-25-booking-flow` and the others, with `mission.md`,
`tech-stack.md` and `roadmap.md`) are history: how the first version was planned. They are not
OpenSpec changes and `openspec validate` does not read them. Read them for the reasons behind the
app; do not edit them and do not add a folder there. `prompts.md` is the course's prompt log and is
history too.

## Conventions

<!-- factory:lessons:start -->

These lessons always apply. Lessons for the files you change are also served by the project's lesson tools.

<!-- factory:lessons:end -->

## Decisions

This project has no decision records. Its constraints are the ones above and in
`openspec/config.yaml`, and the specs hold the behaviour. A choice that should outlive a change goes
in that change's `design.md`.

## Current state

AgentClinic's first version is complete: the content pages, the booking flow, the staff dashboard,
an agent's appointments and the mobile polish. The factory plans and implements its changes from
here on. The first,
`bookings-csv-export`, is under way: group 1 is built (`app/utils/csv.ts`, which turns bookings into
RFC 4180 CSV text, newest appointment first, with `app/test/csv.test.ts`) and group 2 is built (the
`/dashboard/export.csv` resource route, `app/routes/dashboard.export[.]csv.tsx`, with
`app/test/dashboard-export.test.ts`; in the dev server it answers with a 200 and the CSV headers and
does not run the dashboard loader). Tasks 3.1 and 3.2 are built too (the booking action rejects an
`appointmentAt` that is not `YYYY-MM-DDTHH:MM`, with `app/test/book-action.test.ts`, and the CSV builder
prefixes a stored date of any other shape with `'`). The export route now answers 401 unless the request has a staff session or `Authorization: Bearer
<EXPORT_TOKEN>` (task 2.4), and the booking form announces field errors (task 3.6, with
`app/test/booking-form.test.tsx`). In production `app/utils/auth.server.ts` now throws at load without `SESSION_SECRET` instead of signing
with a public fallback (`app/test/auth-session-secret.test.ts`). The login route is renamed to `app/routes/dashboard_.login.tsx` so the dashboard loader no longer wraps it
(`app/test/dashboard-login-route.test.ts`); in the production build `/dashboard/login` answers 200 and a POST of
the right `STAFF_PASSWORD` redirects to `/dashboard` with a session cookie (tasks 3.3 to 3.5). Group 3 is done, including the review fixes of tasks 3.7 to 3.9: the login page announces its error, the login action rejects an empty or unset `STAFF_PASSWORD`, `.env.example` holds no secret values (set `STAFF_PASSWORD` in `.env` to sign in locally) and the development session secret is allowed only when `NODE_ENV` is `development` or `test`.
Group 4 is done: the dashboard shows a Download CSV link to `/dashboard/export.csv` above the booking list, with or without bookings (`app/test/dashboard-link.test.tsx`), and `CHANGELOG.md` has the change's entry. All four groups of `bookings-csv-export` are built; next is review and, once merged, `openspec archive bookings-csv-export -y`.
