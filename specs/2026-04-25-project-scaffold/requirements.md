# Requirements — Phase 1: Project Scaffold

## Context

AgentClinic is a Remix + TypeScript app (see `specs/tech-stack.md`). This phase
establishes the runnable baseline every subsequent phase builds on.

## Scope

- **Remix v2** (Vite-based) with TypeScript strict mode
- **Tailwind CSS v3** wired into the root layout
- **Vitest** wired up with jsdom and `@testing-library/react`
- **Node.js >= 20**
- A minimal AgentClinic home page (`/`) with the clinic name and a tagline
- A layout shell: `Header`, `Main`, and `Footer` components with a linked CSS file
- **Responsive design** — all pages adapt from 320 px phones to wide desktops using mobile-first Tailwind utilities

## Out of scope

- No authentication or session handling
- No database wiring (SQLite comes in a later phase)
- No navigation links or active route highlighting (Phase 2)
- No domain components beyond the home page copy
- No deployment or CI configuration

## Decisions

| Decision | Choice | Reason |
|---|---|---|
| Remix template | Vite + TypeScript | Vite is the modern default; aligns with `tech-stack.md` |
| Tailwind version | v3 | Stable, well-documented, broad ecosystem support |
| TypeScript mode | strict | Established in `tech-stack.md`; catches issues early |
| Test runner | Vitest | Shares the Vite pipeline; no separate babel config needed |
| Test environment | jsdom | Enables DOM assertions for Remix route components |
| Responsive strategy | Mobile-first Tailwind prefixes | Aligns with Tailwind defaults; custom breakpoints only as a last resort |