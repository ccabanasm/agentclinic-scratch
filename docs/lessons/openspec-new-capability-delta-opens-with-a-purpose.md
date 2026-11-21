+++
globs = ["openspec/changes/**/specs/**/spec.md"]
audience = ["planner", "reviewer", "fixer"]
tags = ["openspec", "spec-delta", "archive", "validation"]
sources = [106]
recorded = 2026-11-21
+++

A spec delta that creates a new capability must open with a real `## Purpose` paragraph, above `## ADDED Requirements`. OpenSpec reads a delta's Purpose only when the capability is created; without one, `openspec archive` writes the placeholder `TBD - created by archiving change <name>. Update Purpose after archive.` into `openspec/specs/<capability>/spec.md`, and `openspec validate --all --strict` then fails with 'Purpose section is still a placeholder'. In fix-issue-28 the `repository-secrets` delta had no Purpose. `openspec validate fix-issue-28 --strict` passed before the archive, so the planned validation task did not catch it, and only an archive in a scratch clone showed the failure. Rules: when a change adds a capability that has no folder under `openspec/specs/`, write the Purpose in the delta (copy the form of `openspec/changes/archive/2026-11-08-booking-summary/specs/dashboard-summary/spec.md`) and name everything the capability holds; do not rely on `validate <name> --strict` alone, because it cannot see the placeholder an archive would write. Review a new-capability delta for its Purpose before approving the plan.
