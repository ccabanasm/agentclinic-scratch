# Roadmap

Phases are intentionally small — each one is a single deployable increment.

## Phase 1 — Project Scaffold ✅
- Initialize Remix + TypeScript project
- Add Tailwind CSS
- Confirm `npm run dev` works with a placeholder home page

## Phase 2 — Content & Navigation
- Shared layout component: nav bar with links to all public pages
- Home / landing page with clinic name, tagline, and call-to-action
- Static list of agent ailments (e.g. "Prompt Fatigue", "Token Anxiety"); public browse page: `/ailments`
- Static list of therapies (e.g. "Context Window Expansion", "Human Boundary Setting"); public browse page: `/therapies`
- Agent data model (name, type, current ailment); seed data for a handful of demo agents; public browse page: `/agents`

## Phase 3 — Booking Flow
- Form for an agent to book an appointment (agent, ailment, therapy, time slot)
- Server action to persist the booking
- Confirmation page

## Phase 4 — Staff Dashboard
- Protected route: `/dashboard`
- List all bookings with agent name, ailment, therapy, and appointment time
- Basic status management (pending → confirmed → complete)

## Phase 5 — Agent Dashboard
- Agent-facing view: `/my-appointments`
- Shows the agent's own upcoming and past appointments

## Phase 6 — Polish
- Empty states, loading states, error boundaries
- Consistent Tailwind styling across all pages
- Responsive design is a baseline requirement from Phase 1 — Phase 6 is a final audit, not the first pass