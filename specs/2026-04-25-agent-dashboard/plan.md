# Phase 5 — Agent Dashboard: Plan

---

## 1. DB helper

- Add to `app/db.server.ts`:
  - `getBookingsByAgentId(agentId: number)` — `SELECT bookings.*, ailments.name AS ailment_name, therapies.name AS therapy_name FROM bookings JOIN ailments ... JOIN therapies ... WHERE bookings.agent_id = ? ORDER BY appointment_at ASC`.
- Reuse existing `getAgents()` helper for the selector dropdown.

---

## 2. Agent appointment view (`/my-appointments`)

- **`app/components/AgentAppointments.tsx`** — two modes:
  1. **No agent selected** — render a centered card with `<select name="agentId">` and "View My Appointments" button (GET `<form>`).
  2. **Agent selected** — render agent name heading, then Upcoming and Past sections, each listing appointment cards.
- Appointment card: ailment name, therapy name, formatted datetime, status badge.
- **`app/routes/my-appointments.tsx`**:
  - `loader`: fetch all agents for selector. If `?agentId` param present, also fetch `getBookingsByAgentId(agentId)` and the agent's name. Split bookings into upcoming (appointment_at ≥ now) and past using **lexicographic string comparison** against `new Date().toISOString().slice(0,16)` (both strings are `YYYY-MM-DDTHH:MM` format — valid for same-timezone demos).
  - Return `{ agents, selectedAgent?, upcoming?, past? }`.
  - Render `<AgentAppointments>`.

---

## 3. Empty states

Implemented inside `AgentAppointments.tsx`:
- No agent selected → show selector only.
- Agent selected, no bookings → "{name} has no appointments yet." + link to `/book`.
- Upcoming empty → "No upcoming appointments." inline.
- Past empty → omit Past heading entirely.

---

## 4. Nav drawer update

- Add "My Appointments" link to `app/components/NavDrawer.tsx`.

---

## 5. Tests

- `tests/my-appointments.test.ts`:
  - `getBookingsByAgentId` returns only bookings for the specified agent with joined names.
  - Loader with no `agentId` param returns `{ agents }` only.
  - Loader with valid `agentId` returns correct upcoming/past split based on `appointment_at` vs now.
