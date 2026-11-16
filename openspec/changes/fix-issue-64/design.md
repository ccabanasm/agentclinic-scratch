# Design

## Context

See `proposal.md` for the motivation. The lesson `docs/lessons/openspec-one-fact-one-wording-across-change-files.md` ends with the instruction that a task adding a changelog entry names "the date as the day the task is done and the form of the entry (a one-line bullet under a plain `## YYYY-MM-DD` heading, not the longer fold entries)". That wording describes the form in prose and names no entry to copy, and its heading form is out of date: every one-change entry since 2026-11-06 is headed `## YYYY-MM-DD · <change>`, and only the 2026-04-25 and 2026-04-26 entries have a bare date. The `fix-issue-35` plan named the date but described the form only as "the entries below it", which was ambiguous once a fold entry sat directly below the new one. The lesson header (`globs`, `audience`, `tags`, `sources`, `recorded`) matches tracked files and stays as it is.

## Goals / Non-Goals

**Goals:**
- A planner who reads the lesson names a concrete exemplar entry by its heading, and does not point at "the entries below it" or "the newest entry".

**Non-Goals:**
- Editing the archived `fix-issue-35` tasks.md. The archive is the dated record of merged work.
- Adding a CHANGELOG format rule to `AGENTS.md`, `openspec/config.yaml` or a spec. The format is a precedent, and the lessons carry precedent here.
- Adding a second lesson. One fact has one wording, and this fact belongs to the existing lesson.
- Changing `CHANGELOG.md` beyond this change's own one-bullet entry. AGENTS.md says the changelog records each merged change, so a lesson-only change gets an entry like any other; the fix touches no behaviour, and no older entry is edited.

## Decisions

- **Edit the existing lesson in place.** The lesson already covers "the form of the entry", so the gap is in how it says it. A sibling lesson would give two wordings of one rule, which is the failure this lesson is about.
- **Name the exemplar by heading, in the lesson's own words.** The lesson says the form of the entry is one bullet under a `## YYYY-MM-DD · <change>` heading with no `· plan review fold` or `· code review fold` suffix, and the task names one existing entry of that form by its heading as the form to copy, for example `## 2026-11-15 · fix-issue-33`, after confirming that heading exists in `CHANGELOG.md`. It drops the words "plain `## YYYY-MM-DD` heading", so the heading is described one way only. The lesson says why: a plan-review fold adds longer `· plan review fold · round N` entries above older ones, so "the entries below it" can point at a fold entry. The `fix-issue-33` entry is the example because it is the plainest one in `CHANGELOG.md` today.
- **Give the change its own changelog entry, in the form the lesson now asks for.** `## <date> · fix-issue-64` with one bullet, copying the `## 2026-11-15 · fix-issue-33` entry. Plan-review folds add `· plan review fold · round N` entries for this change; the one-bullet entry is separate and is added by task 1.4, above every other entry.
- **Leave `sources` and `recorded` alone.** They record where the lesson came from; the curator updates them when it records lessons from a merged PR.

Alternative not taken: amending the archived `fix-issue-35` tasks.md as the issue's suggested change implies. It would rewrite a dated record of work that was implemented correctly.

## Risks / Trade-offs

- [A named exemplar can go stale if its entry is later reworded] → The lesson tells the planner to confirm that the named entry exists in `CHANGELOG.md` when writing the task (task 1.1 puts that into the lesson's sentence), and the exemplar is a heading, which the changelog's newest-first order never rewrites.
- [`factory lessons check` fails on the edited file] → The header is not touched; the task runs the check and fixes what it reports.
