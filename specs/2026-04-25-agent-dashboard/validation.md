# Phase 5 — Agent Dashboard: Validation

## Automated (Vitest)

All tests must pass (`npm test`) before this phase is mergeable.

| Test | What it asserts |
|---|---|
| `getBookingsByAgentId` helper | Returns only bookings for the specified agent with joined `ailment_name` and `therapy_name` |
| `getBookingsByAgentId` — wrong id | Returns an empty array (no error) |
| `my-appointments` loader — no agentId | Returns `{ agents }` only; no `upcoming`/`past` keys |
| `my-appointments` loader — valid agentId | Returns `{ agents, selectedAgent, upcoming, past }` with correct time-based split |

---

## Manual Checklist

Run `npm run dev` and verify each item in a browser.

### Selector state (`/my-appointments`, no agent chosen)

- [ ] `/my-appointments` loads — shows agent selector dropdown and "View My Appointments" button
- [ ] All seeded agents appear in the dropdown

### Appointments view (`/my-appointments?agentId=N`)

- [ ] Selecting an agent and submitting navigates to `?agentId=N`
- [ ] Agent name is displayed as a heading
- [ ] Upcoming appointments section lists bookings with appointment_at ≥ now
- [ ] Past appointments section lists bookings with appointment_at < now
- [ ] Each card shows ailment name, therapy name, formatted datetime, and status badge

### Empty states

- [ ] Agent with no bookings shows "{name} has no appointments yet." with a link to `/book`
- [ ] Agent with only past bookings: "No upcoming appointments." is shown; Past section is present
- [ ] Agent with only upcoming bookings: Past section heading is absent

### Navigation

- [ ] "My Appointments" appears in the nav drawer and links to `/my-appointments`

---

## Cross-Cutting Checks

### Responsive

- [ ] Selector card is usable at 320 px
- [ ] Appointment cards stack vertically on mobile

### Quality

- [ ] No TypeScript errors (`tsc --noEmit`)

---

## Merge Criteria

Phase 5 is ready to merge when:
1. All Vitest tests pass.
2. Every manual checklist item is checked.
3. No TypeScript errors.
