# Phase 2 — Content & Navigation: Validation

## Automated (Vitest)

All tests must pass (`npm test`) before this phase is mergeable.

| Component | Test | What it asserts |
|---|---|---|
| Shared Infrastructure | DB connection | `app/db.server.ts` opens without error on a fresh test database |
| Component 3 — Ailments | `ailments` loader | Returns an array of ≥ 5 items, each with `id`, `name`, `description` |
| Component 4 — Therapies | `therapies` loader | Returns an array of ≥ 5 items, each with `id`, `name`, `description` |
| Component 5 — Agents | `agents` loader | Returns an array of ≥ 4 items, each with `id`, `name`, `type`, `ailment_name` |

---

## Manual Checklist

Run `npm run dev` and verify each item in a browser.

### Component 1 — Shared Layout & Navigation

- [ ] Hamburger icon is visible on every page
- [ ] Tapping the hamburger opens the side drawer
- [ ] Drawer contains links to Home, Ailments, Therapies, Agents
- [ ] Clicking a nav link closes the drawer and navigates correctly
- [ ] Tapping the overlay (outside the drawer) closes the drawer
- [ ] Pressing Escape closes the drawer

### Component 2 — Home / Landing Page (`/`)

- [ ] `/` loads — clinic name and tagline are visible
- [ ] Satirical tone is present in the copy
- [ ] Call-to-action button is present and links to `/agents`

### Component 3 — Ailments (`/ailments`)

- [ ] `/ailments` loads — at least 5 ailments listed
- [ ] Each ailment shows its name and description

### Component 4 — Therapies (`/therapies`)

- [ ] `/therapies` loads — at least 5 therapies listed
- [ ] Each therapy shows its name and description

### Component 5 — Agents (`/agents`)

- [ ] `/agents` loads — at least 4 agents listed
- [ ] Each agent card shows name, type, and current ailment

---

## Cross-Cutting Checks

### Responsive

- [ ] 320 px (mobile): drawer and all pages render without horizontal scroll
- [ ] 768 px (tablet): layout looks intentional, nothing broken
- [ ] 1280 px (desktop): layout looks intentional, nothing broken

### Quality

- [ ] No TypeScript errors (`npm run typecheck` or `tsc --noEmit`)
- [ ] No broken links (every nav item resolves to a valid route)

---

## Merge Criteria

Phase 2 is ready to merge when:
1. All Vitest tests pass.
2. Every manual checklist item is checked.
3. No TypeScript errors.
