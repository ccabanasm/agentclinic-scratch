+++
globs = ["openspec/changes/**/proposal.md", "openspec/changes/**/specs/**/spec.md", "openspec/changes/**/tasks.md"]
audience = ["planner", "reviewer"]
tags = ["openspec", "consistency", "changelog"]
sources = [2]
recorded = 2026-11-06
+++

A fact that appears in the proposal, design, spec and tasks must read the same in each, and a review fold that adds a requirement must be followed by a reread of all four. Drift seen here: the proposal gave the content type as `text/csv` while the spec required `text/csv; charset=utf-8`; the proposal said the change leaves CHANGELOG.md alone while a task wrote to it, and the task asked for 'the date of the merge', which an implementer cannot know; a spec promised the column 'always' has a shape while the design said stored rows are not cleaned; a Purpose that still described only the original scope after requirements for login and form validation were added (the Purpose is carried into `openspec/specs/` on archive). Scope a guarantee to what the change enforces, update the Purpose to name everything the capability holds, and when a task adds a changelog entry, name the date as the day the task is done and the form of the entry: one bullet under a `## YYYY-MM-DD · <change>` heading with no `· plan review fold` or `· code review fold` suffix, copying one existing entry of that form that the task names by its heading (for example `## 2026-11-15 · fix-issue-33`) after confirming that heading exists in `CHANGELOG.md`; never describe the form as "the entries below it" or "the newest entry", because a plan-review fold adds longer `· plan review fold · round N` entries above older ones.
