# Tech Stack

## Server-Side Rendering

All pages are rendered on the server. There is no client-side SPA bootstrap — HTML arrives fully formed. This keeps the app fast, SEO-friendly, and simple to reason about.

## Recommended Framework

**Remix** (Node.js adapter)

Remix is the recommended framework for AgentClinic. Every route is a server module: a `loader` function fetches data on the server before the page renders, and an `action` function handles form submissions server-side. TypeScript types flow from server to UI with no extra layer needed.

Why Remix over the alternatives:
- Loaders and actions make the booking flow and dashboards straightforward to implement.
- Progressive enhancement means forms work even without JavaScript.
- The file-based routing maps cleanly onto the AgentClinic page structure.
- First-class TypeScript support throughout.

## Language

**TypeScript** across the entire codebase — server modules, route components, and shared domain types.

## Styling

**PicoCSS** — classless semantic CSS framework. Standard HTML elements are styled automatically with no utility classes required. Override defaults via PicoCSS CSS custom properties; add a minimal `app/styles/app.css` only when PicoCSS defaults are insufficient.

The UI is **mobile-first and responsive**. All pages must render correctly from small phone screens (320 px) through wide desktop viewports. PicoCSS is responsive by default; custom CSS breakpoints are added only when its defaults are insufficient.

## Database

**SQLite** — lightweight, file-based, zero infrastructure to run locally. A good fit for a teaching project and conference demo where simplicity matters over scalability.

## Runtime

**Node.js** via the Remix Node adapter.

## Testing

**Vitest** — fast unit and integration tests that run inside the same Vite pipeline used for the app. Each spec phase documents its acceptance criteria in a `validation.md`; Vitest tests are the automated enforcement of those criteria. Run with `npm test`.

## Package Manager

**npm** (aligned with the existing `package.json`).