# Proposal

## Why

Issue #33 (accessibility review) found that the served staff login page has no `h1`: its only headings are the site header's `<h2>AgentClinic</h2>` and the page title `<h2>Staff Login</h2>`. Every other page titles itself with an `h1`, so a screen reader user who navigates by heading on the login page finds no main heading. The page's title should be its `h1`.

## What Changes

- In `app/routes/dashboard_.login.tsx`, the page title `Staff Login` becomes an `<h1>` instead of an `<h2>`. Nothing else on the page changes: the form, the error announcement, the focus behaviour and the route's loader and action stay as they are.
- A requirement and scenarios in the `bookings-export` capability state that the login page's main heading is an `h1` named "Staff Login", and a jsdom test pins it.
- `CHANGELOG.md` records the change.

Out of scope: the site header's `<h2>AgentClinic</h2>` in `app/components/NavDrawer.tsx` stays an `h2` on every page, as it does on the pages that already have an `h1`; changing it would be an app-wide change of its own. No CSS is added: the page uses PicoCSS's `h1` defaults like the other pages.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `bookings-export`: a new requirement, "Staff login page has an h1 as its main heading". The capability already owns the login page (its reachability and its error announcement), and no existing requirement changes.

## Impact

- Code: one element in `app/routes/dashboard_.login.tsx`.
- Tests: `app/test/dashboard-login-form.test.tsx` gains the heading tests.
- Docs: `CHANGELOG.md` gains an entry.
- Visual: PicoCSS renders an `h1` larger than an `h2`, so the title in the login card grows; it must still fit the card at 320 px.
- No change to routes, the database, authentication, or dependencies.
