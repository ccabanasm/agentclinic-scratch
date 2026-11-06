# Lesson files

Each lesson is a Markdown file in this directory. Its kebab-case filename without `.md` is its
unique id; do not put an `id` field in the header. A file is a lesson only when its first line is
`+++`, so this README is exempt from the lesson reader.

A lesson looks like this:

```markdown
+++
globs = ["app/routes/*.tsx"]
audience = ["implementer", "reviewer"]
tags = ["forms"]
sources = []
recorded = 2026-11-03
+++

Name the failure the lesson prevents, and what to do instead.
```

The two `+++` lines delimit a TOML header. All five fields are required:

- `globs`: a nonempty list of repository-relative POSIX path patterns. `*` stays inside a
  directory; `**` crosses directories. Each pattern must match a tracked file (`git ls-files`).
  Use `**` alone only for a lesson about the process as a whole: it makes the lesson always-apply
  and renders it into `AGENTS.md`, under *Conventions*.
- `audience`: a nonempty list drawn from `implementer`, `reviewer`, `fixer`, `orchestrator`,
  `planner` and `curator`.
- `tags`: a list of topic strings; it may be empty.
- `sources`: a list of source pull request numbers as integers, or `[]`.
- `recorded`: an unquoted TOML date (`YYYY-MM-DD`).

The only optional field is `enforced_by`, a string naming a test that enforces the lesson.

Write one concrete lesson in the body, including the failure that makes it useful. After adding or
editing a lesson, run `factory lessons render` and `factory lessons check`. Edit a lesson's file,
never its generated text in `AGENTS.md`: the render replaces the block between the
`factory:lessons` markers.

The factory's learn stage curates the lessons after each pull request it merges: it writes the
files and renders `AGENTS.md`, and a person reviews what it learned in the commit and corrects or
retires a lesson by editing its file.
