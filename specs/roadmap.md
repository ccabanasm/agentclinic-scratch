# Roadmap

Phases are intentionally small — each one is a single deployable increment.

## Phase 1 — Project Scaffold ✅
- Initialize Remix + TypeScript project
- Add Tailwind CSS
- Confirm `npm run dev` works with a placeholder home page

## Phase 2 — Shell Layout
- Shared layout component: nav bar, footer
- Home / landing page with clinic name, tagline, and call-to-action

## Phase 3 — Ailments Catalog
- Static list of agent ailments (e.g. "Prompt Fatigue", "Token Anxiety")
- Public browse page: `/ailments`

## Phase 4 — Therapies Catalog
- Static list of therapies (e.g. "Context Window Expansion", "Human Boundary Setting")
- Public browse page: `/therapies`

## Phase 5 — Agent Profiles
- Agent data model (name, type, current ailment)
- Seed data for a handful of demo agents
- Public browse page: `/agents`

## Phase 6 — Booking Flow
- Form for an agent to book an appointment (agent, ailment, therapy, time slot)
- Server action to persist the booking
- Confirmation page

## Phase 7 — Staff Dashboard
- Protected route: `/dashboard`
- List all bookings with agent name, ailment, therapy, and appointment time
- Basic status management (pending → confirmed → complete)

## Phase 8 — Agent Dashboard
- Agent-facing view: `/my-appointments`
- Shows the agent's own upcoming and past appointments

## Phase 9 — Polish
- Empty states, loading states, error boundaries
- Consistent Tailwind styling across all pages
- Responsive design is a baseline requirement from Phase 1 — Phase 9 is a final audit, not the first pass