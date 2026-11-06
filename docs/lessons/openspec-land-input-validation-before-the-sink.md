+++
globs = ["openspec/changes/**/tasks.md"]
audience = ["planner", "implementer", "reviewer"]
tags = ["planning", "task-order", "injection", "csv"]
sources = [20]
recorded = 2026-11-06
+++

Order the task groups so that no group puts a sink on main before the check that makes its input safe. In bookings-csv-export the export route (group 2) merged while the check that rejects a non-date `appointmentAt` (task 3.1) was still unbuilt, so an anonymous POST to /book put `=HYPERLINK(...)` at the top of the CSV that a spreadsheet loads, and the plan's own risk section had only noted the gap for later. When a group adds an export, render or query that reads a column filled by a form field, put the validation of that field in the same group or an earlier one, and say in the task what happens to rows stored before the check (clean them, or neutralise them at the sink). A risk that names a later group as the fix is a reason to reorder, not to accept the gap.
