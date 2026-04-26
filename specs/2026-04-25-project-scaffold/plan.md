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

## 4. Main layout component
- Create `app/components/Header.tsx`, `app/components/Main.tsx`, and `app/components/Footer.tsx` as individual files:
  - `<Header>` — site name / top nav placeholder
  - `<Main>` — wraps `{children}` passed to it
  - `<Footer>` — clinic tagline or copyright line
- Create `app/components/Layout.tsx` that imports and composes the three sub-components, accepting `{children}` and rendering them inside `<Main>`
- Create `app/styles/layout.css` with structural rules for the three regions (e.g. sticky header, flex column, footer pinned to bottom)
- Import `layout.css` inside `Layout.tsx` using a Vite `?url` import and export a `links` function so the stylesheet is added via Remix's `<Links>` mechanism
- Wrap the home page (`_index.tsx`) with `<Layout>` and remove the inline centering styles that duplicated layout concerns

## 5. Smoke test
- Run `npm run dev` — dev server starts without errors
- Open `http://localhost:3000` — AgentClinic home page renders with name and tagline
- Confirm Tailwind styles are visibly applied
- Run `tsc --noEmit` — zero TypeScript errors