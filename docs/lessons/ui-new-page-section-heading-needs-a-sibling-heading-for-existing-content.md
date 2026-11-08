+++
globs = ["app/routes/*.tsx", "app/components/*.tsx"]
audience = ["implementer", "reviewer", "fixer", "planner"]
tags = ["accessibility", "headings", "semantics", "dashboard"]
sources = [49]
recorded = 2026-11-08
+++

When a change adds a headed section to a page that already had content directly under its `<h1>`, give the existing content its own heading at the same level in the same change. Heading navigation puts everything after the last heading inside that heading's section, and a `<section>` with no accessible name has no landmark role to mark its end. In booking-summary the new `<h2>Clinic at a glance</h2>` was placed above the staff booking table, which has no heading of its own, so a screen reader user moving by heading heard 'Staff Dashboard' and 'Clinic at a glance' and found no heading to jump to the bookings, the dashboard's main task; the table, with its Confirm and Complete buttons, sounded like part of the summary. Rules: after adding a heading, read the page's outline top to bottom and check that each region (summary, list, form) sits under a heading that names it; add `<h2>Bookings</h2>` or the like before the existing list, optionally wrapping each part in a `<section aria-labelledby>`; and add a jsdom test that renders the route and asserts the heading by `getByRole('heading', { name })` and its document order relative to the new section and the table. No project tool checks the heading outline, so this is a reviewer read plus that test.
