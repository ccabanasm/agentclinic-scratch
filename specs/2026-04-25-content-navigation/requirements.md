# Phase 2 — Content & Navigation: Requirements

## Scope

Build all public-facing content pages and the shared site layout. By the end of this phase a visitor can navigate to every public page and browse agents, ailments, and therapies.

---

## Component 1 — Shared Layout & Navigation

**Component file:** `app/components/NavDrawer.tsx`

A shared root layout wraps every page. Nav is a **mobile-first hamburger / side drawer**:
- Hamburger icon (top-left) opens a full-height drawer with links to Home, Ailments, Therapies, Agents.
- Drawer closes on link click and on overlay tap.
- On wider viewports (`md:` and up) the drawer can remain as-is or collapse into an inline top bar — implementation choice, but both must pass the responsive audit.

## Component 2 — Home / Landing Page (`/`)

**Component file:** `app/components/HomePage.tsx`

- Displays the clinic name and a satirical tagline (see `specs/mission.md` for tone).
- Includes a call-to-action button that links to `/agents`.
- No server data needed — static content only.

## Component 3 — Ailments (`/ailments`)

**Component file:** `app/components/AilmentsList.tsx`

- Public browse page listing all agent ailments.
- Each ailment shows its name and description.
- Data sourced from the `ailments` table (see Data Layer below).
- Minimum seed data: ≥ 5 ailments, e.g. Prompt Fatigue, Token Anxiety, Context Collapse, Hallucination Spiral, Boundary Erosion Disorder.

## Component 4 — Therapies (`/therapies`)

**Component file:** `app/components/TherapiesList.tsx`

- Public browse page listing all available therapies.
- Each therapy shows its name and description.
- Data sourced from the `therapies` table (see Data Layer below).
- Minimum seed data: ≥ 5 therapies, e.g. Context Window Expansion, Human Boundary Setting, Grounding Through Structured Output, Recursive Self-Reflection, Emergency Stop Therapy.

## Component 5 — Agents (`/agents`)

**Component file:** `app/components/AgentsList.tsx`

- Public browse page listing demo agents.
- Agent data model: `name`, `type`, `current ailment` (foreign key to ailments).
- Each agent card shows name, type badge, and current ailment name.
- Data sourced from the `agents` table joined to `ailments` (see Data Layer below).
- Minimum seed data: ≥ 4 agents, e.g. GPT-Maxine (LLM, Prompt Fatigue), Claude-9000 (Assistant, Token Anxiety), BERT-icus (Classifier, Context Collapse), AutoGPT-Jr (Autonomous, Hallucination Spiral).

---

## Data Layer

**SQLite is introduced in this phase.** Rationale: Phase 3 needs persistence for bookings; standing up the database now avoids swapping the data layer mid-stream.

- Install `better-sqlite3` (with `@types/better-sqlite3`).
- Create `db/schema.sql` with tables: `ailments (id, name, description)`, `therapies (id, name, description)`, `agents (id, name, type, ailment_id)`.
- Write a seed script (`db/seed.ts` or `db/seed.sql`) that populates demo rows for Components 3–5.
- The Remix `loader` for each data-backed route reads from SQLite — no in-memory arrays.

## Design Constraints

- Mobile-first: baseline at 320 px, must also render cleanly at 768 px and 1280 px+.
- **PicoCSS** — classless semantic CSS framework. Style via standard HTML elements and PicoCSS custom properties; add a minimal `app/styles/app.css` only when PicoCSS defaults are insufficient.
- Tone is playful / satirical (see `specs/mission.md`). Copy on the home page must reflect this.
- No authentication in this phase. All four routes are fully public.

## Out of Scope

- Booking form (Phase 3)
- Staff or agent dashboards (Phase 4–5)
- Any write path to the database
