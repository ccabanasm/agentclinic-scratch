# Proposal

## Why

Issue #64 is a low-severity plan-review finding left open when PR #63 merged: task 1.3 of `fix-issue-35` asked for a CHANGELOG entry "with one bullet in the form of the entries below it". After the plan-review fold, the entry directly below the new one was the longer `fix-issue-35 · plan review fold · round 1` entry, so the task named two formats to match. The implementer chose the plain one-bullet form (the `fix-issue-33` entry's shape), so the app and `CHANGELOG.md` are already right and `fix-issue-35` is archived. The risk is the planner wording, which can recur in the next change that asks for a CHANGELOG entry.

The lesson `openspec-one-fact-one-wording-across-change-files` already tells a planner to name the date and "the form of the entry"; the `fix-issue-35` plan met only half of it. The lesson does not say how to name the form, so "the entries below it" still reads as compliant.

## What Changes

- Tighten the lesson `docs/lessons/openspec-one-fact-one-wording-across-change-files.md` so a task that asks for a CHANGELOG entry must name an exemplar entry by its heading (for example the `## 2026-11-15 · fix-issue-33` entry) and must not point at "the entries below it", because a plan-review fold adds longer entries above older ones.
- The archived `fix-issue-35` change is not edited: the archive is the dated record of merged work.
- No app code, spec, test, `AGENTS.md` or `openspec/config.yaml` changes. `CHANGELOG.md` gets one entry, `## <date> · fix-issue-64`, with one bullet in the form of the `## 2026-11-15 · fix-issue-33` entry, because AGENTS.md records each merged change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This is a docs-only change to a lesson, so the change sets `skip_specs: true` in `.openspec.yaml`. No existing spec states anything about CHANGELOG format.

## Impact

- Two files edited: `docs/lessons/openspec-one-fact-one-wording-across-change-files.md` and `CHANGELOG.md`. The lesson's `globs` already match tracked files, so its header stays as it is. The changelog gets only this change's own entry.
- Planners and reviewers of later changes receive the sharper wording through the project's lesson tools.
