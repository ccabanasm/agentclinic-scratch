# Phase 2 — Content & Navigation: Plan

---

## Shared Infrastructure

### 1. CSS framework swap

- Uninstall Tailwind: remove `tailwindcss`, `postcss`, `autoprefixer`; delete `tailwind.config.ts` and `postcss.config.js`.
- Install PicoCSS: `npm install @picocss/pico`.
- Import PicoCSS in `app/root.tsx`: `import "@picocss/pico/css/pico.min.css"`.
- Create `app/styles/app.css` for any project-specific overrides; import it in `app/root.tsx` after PicoCSS.

### 2. Database setup

- Install `better-sqlite3` and `@types/better-sqlite3`.
- Create `db/schema.sql`: `ailments (id, name, description)`, `therapies (id, name, description)`, `agents (id, name, type, ailment_id)`.
- Create `db/seed.ts` (or `.sql`): insert ≥ 5 ailments, ≥ 5 therapies, ≥ 4 agents.
- Create `app/db.server.ts`: opens the SQLite connection, runs schema on first boot, exports typed query helpers.

### 3. TypeScript domain types

- Define `Ailment`, `Therapy`, `Agent` interfaces in `app/types.ts` (or co-located in `app/db.server.ts`).
- Types derive from the DB schema — no separate DTOs needed at this stage.

---

## Component 1 — Shared Layout & Navigation

### 4. Root layout and nav drawer

- **`app/components/NavDrawer.tsx`** — hamburger button, animated side drawer, overlay, close-on-link-click. Nav links: Home, Ailments, Therapies, Agents. Fully keyboard-accessible (focus trap in open drawer, Escape closes).
- `app/root.tsx` — add shared layout shell and render `<NavDrawer />`.

---

## Component 2 — Home / Landing Page (`/`)

### 5. Home page

- **`app/components/HomePage.tsx`** — clinic name, satirical tagline, call-to-action button linking to `/agents`. No data props needed.
- `app/routes/_index.tsx` — renders `<HomePage />`; no loader.

---

## Component 3 — Ailments (`/ailments`)

### 6. Ailments page

- **`app/components/AilmentsList.tsx`** — accepts `ailments: Ailment[]`; renders page heading and a card/list of ailments with name and description.
- `app/routes/ailments.tsx` — loader: `SELECT * FROM ailments ORDER BY name`; renders `<AilmentsList />`.

---

## Component 4 — Therapies (`/therapies`)

### 7. Therapies page

- **`app/components/TherapiesList.tsx`** — accepts `therapies: Therapy[]`; renders page heading and a card/list of therapies with name and description.
- `app/routes/therapies.tsx` — loader: `SELECT * FROM therapies ORDER BY name`; renders `<TherapiesList />`.

---

## Component 5 — Agents (`/agents`)

### 8. Agents page

- **`app/components/AgentsList.tsx`** — accepts `agents: Agent[]`; renders page heading and agent cards showing name, type badge, and current ailment.
- `app/routes/agents.tsx` — loader: `SELECT agents.*, ailments.name AS ailment_name FROM agents LEFT JOIN ailments ON agents.ailment_id = ailments.id ORDER BY agents.name`; renders `<AgentsList />`.

---

## Testing

### 9. Tests

- Write Vitest tests in `tests/` (or co-located `*.test.ts`) covering each loader.
- Tests call loaders directly (not via HTTP) and assert correct data shape and row count against the seeded database.
- Run `npm test` — all tests green before phase is considered done.
