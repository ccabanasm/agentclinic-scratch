# Design

## Context

The login route `app/routes/dashboard_.login.tsx` renders `<main className="login-page"><article><h2>Staff Login</h2><form>…` and is the only page without an `h1`. The site header's `<h2>AgentClinic</h2>` comes from `app/components/NavDrawer.tsx` and appears on every page, including pages that have an `h1`. `app/styles/app.css` styles `.site-header h2`, `.login-page` and `.login-page article` only; no rule targets the login title. See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- The login page has exactly one `h1`, its title.

**Non-Goals:**
- Changing the header's `h2` or the heading outline of other pages.
- Changing the login form, its error announcement, the action or the loader.

## Decisions

- **Change the element, not the site header.** The title becomes an `h1` in place. Alternative: demote the header's `h2` to a non-heading, which fixes the outline on every page but is an app-wide change that the other pages' tests and styles would have to follow. The other pages already live with the header `h2`, so this change matches them.
- **No CSS.** The title takes PicoCSS's `h1` defaults, as the other pages' titles do. Alternative: a `.login-page h1` rule to keep the old `h2` size. The overlay is kept minimal, so a rule is added only if the title does not fit the card at 320 px (the card is at most 400 px wide and takes the full width below that).
- **Spec in `bookings-export`, test in the existing file.** That capability already owns the login page's reachability and error announcement. The test goes in `app/test/dashboard-login-form.test.tsx`, which renders the route in jsdom with `@remix-run/react` mocked to `useActionData`. Queries by role and level fail on the current `h2`, so the test fails without the change. A new capability for one heading would be a near-duplicate.

## Risks / Trade-offs

- [The `h1` is larger than the `h2` and may crowd the card at 320 px] → Task 1.4 renders the production build at 320 px and looks; add a `.login-page h1` size rule only if it does not fit.
- [The header's `h2` still precedes the `h1` in document order] → Accepted: every other page has the same order.
