+++
globs = ["openspec/changes/**/tasks.md"]
audience = ["planner", "reviewer", "implementer"]
tags = ["openspec", "verification", "walkthrough"]
sources = [43]
recorded = 2026-11-08
+++

A walkthrough step in a task (a `curl` plus `grep`, a browser check) must fail when the new behaviour is missing, the same bar as a named test. Check for text or markup that only the new behaviour prints, not text another part of the page already prints. In booking-summary the empty-dashboard check grepped for 'No bookings yet.', which `StaffBookingList` prints on its own, so it passed with the summary's empty branch left out. Rules: before writing the expected string, search the existing components for it; anchor the check to the new element (for example the `<h2>` immediately followed by the expected `<p>`) and add a negative check for what must be absent (no 'Total' label). A walkthrough that creates data through a form must state values that make the expected result true on the day it runs: a time-dependent result such as a next appointment needs an `appointmentAt` later than the server's current local time, not the past dates the existing tests use.
