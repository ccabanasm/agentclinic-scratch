+++
globs = ["app/components/*.tsx", "app/routes/*.tsx"]
audience = ["implementer", "reviewer", "fixer"]
tags = ["accessibility", "forms", "validation"]
sources = [20]
recorded = 2026-11-06
+++

When a change makes a server-side field error reachable (a new check in an action), wire the error to the field in the same change: set `aria-invalid` on the control, give the error text an `id` and point `aria-describedby` at it, and put `autoFocus` on the first invalid control, because a plain `<form method="post">` reloads the page and leaves focus on `body`. Make the message say what is wrong with the value, and let the control's own attributes (`max`, `min`, `pattern`) stop the same bad value before submit where the browser can. In bookings-csv-export the new date-shape check rejected a datetime-local value with a five-digit year, and the form told the person only 'Please choose a date and time' beside a field that already held a date. Add a jsdom test that renders the component with the error and asserts these attributes.
