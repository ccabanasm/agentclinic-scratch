+++
globs = ["openspec/changes/**/specs/**/spec.md", "openspec/changes/**/design.md", "openspec/changes/**/tasks.md"]
audience = ["planner", "reviewer"]
tags = ["openspec", "spec", "consistency"]
sources = [43]
recorded = 2026-11-08
+++

A behaviour that a task tests or that design.md states as a rule must have a requirement or scenario in the spec delta; the spec is what settles which reading is right. In booking-summary, task 1.2 tested a booking with an unknown status and design.md said it could still be the next appointment, but the spec was silent, so `status === 'pending' || status === 'confirmed'` and `status !== 'complete'` both passed every planned test. Rules: when a task names a test, find the spec scenario it backs and add one if none exists; when design.md states an edge-case rule (what counts, what is excluded, what can still be selected), write it as a scenario with WHEN/THEN lines, and give the case that tells the two plausible implementations apart its own named test.
