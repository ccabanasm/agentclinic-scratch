# Plan — Phase 1: Project Scaffold

## 1. Initialize project
- Run `npx create-remix` with the Vite + TypeScript template
- Remove default placeholder content (demo routes, boilerplate copy)
- Confirm `tsc --noEmit` passes on the clean scaffold

## 2. Add Tailwind CSS
- Install `tailwindcss`, `postcss`, and `autoprefixer`
- Generate `tailwind.config.ts` and `postcss.config.js`
- Import Tailwind directives into the root stylesheet (`app/tailwind.css`)
- Reference the stylesheet in `app/root.tsx`

## 3. Minimal AgentClinic home page
- Replace the Remix default index route with `app/routes/_index.tsx`
- Display the clinic name ("AgentClinic") and a short tagline
- Apply Tailwind styles so the page looks intentional, not unstyled
- No navigation, no links — content only; layout shell comes in Phase 2

## 4. Smoke test
- Run `npm run dev` — dev server starts without errors
- Open `http://localhost:3000` — AgentClinic home page renders with name and tagline
- Confirm Tailwind styles are visibly applied
- Run `tsc --noEmit` — zero TypeScript errors