# Phase 5 — Agent Dashboard: Requirements

## Scope

An agent-facing view at `/my-appointments` where an agent selects their identity from a dropdown and sees their own upcoming and past appointments. No authentication required — identity is chosen via URL param, matching the pattern established by the booking flow.

---

## Component 1 — Agent Selector

**Route:** `/my-appointments`  
**Route file:** `app/routes/my-appointments.tsx`  
**Component file:** `app/components/AgentAppointments.tsx`

On first load (no agent selected):
- Render a centered card with a `<select>` of all agents and a "View My Appointments" submit button.
- Submitting the form navigates to `/my-appointments?agentId={id}` (GET form, no server write).

When `?agentId=` is present:
- Loader fetches all bookings for that agent joined to ailment and therapy names, ordered by `appointment_at` ascending.
- Splits results into two sections: **Upcoming** (appointment_at ≥ now) and **Past** (appointment_at < now).
- Renders agent name as a heading above both sections.

---

## Component 2 — Appointment Card

Each appointment displays:
- Ailment name
- Therapy name
- Appointment datetime (human-readable, e.g. "May 1, 2026 at 2:00 PM")
- Status badge (`pending`, `confirmed`, `complete`)

Status badge colour convention (PicoCSS `data-tooltip` or inline style is acceptable):
- `pending` — neutral/default
- `confirmed` — primary/blue
- `complete` — success/green

---

## Empty States

- No agent selected: show the selector card only.
- Agent selected, no appointments: show "{Agent name} has no appointments yet." with a link to `/book`.
- Upcoming section empty: show "No upcoming appointments." inline (do not hide the Past section).
- Past section empty: omit the Past section heading entirely.

---

## Navigation

- Add a "My Appointments" link to the nav drawer.

---

## Out of Scope

- Cancelling or modifying appointments from this view.
- Any form of agent authentication — identity is purely self-declared via the dropdown.
