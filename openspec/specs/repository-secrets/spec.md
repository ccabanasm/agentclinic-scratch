# repository-secrets Specification

## Purpose
Keeps the repository from publishing a working credential: `.env.example` lists every secret the app reads (`STAFF_PASSWORD`, `SESSION_SECRET`, `EXPORT_TOKEN`) with no value, `.gitignore` carries its own rule for the real `.env`, and `.env.example` stays tracked and un-ignored.

## Requirements

### Requirement: The example env file lists every secret empty
The example env file `.env.example` SHALL list `STAFF_PASSWORD`, `SESSION_SECRET` and `EXPORT_TOKEN` each exactly once, with no value, so that a published value is never a working credential. An assignment SHALL be read whether or not its line is indented or starts with `export`, one pair of empty surrounding quotes SHALL not count as a value, and every assignment of a name SHALL count.

#### Scenario: Secrets listed empty
- **WHEN** `.env.example` is read and each of the three names has one assignment with nothing after the `=`
- **THEN** the check passes for every one of them

#### Scenario: A secret has a value
- **WHEN** `.env.example` holds `EXPORT_TOKEN=change-me`
- **THEN** the check for `EXPORT_TOKEN` fails and reports the value `change-me`

#### Scenario: A quoted empty value
- **WHEN** `.env.example` holds `SESSION_SECRET=""`
- **THEN** the value is read as empty and the check for `SESSION_SECRET` passes

#### Scenario: A second assignment of the name
- **WHEN** `.env.example` holds `EXPORT_TOKEN=` followed by a later line `EXPORT_TOKEN=change-me`
- **THEN** the check for `EXPORT_TOKEN` fails and reports both values, the empty one and `change-me`

#### Scenario: An indented export line
- **WHEN** `.env.example` holds the line `  export SESSION_SECRET="abc"`
- **THEN** the line is read as an assignment of `SESSION_SECRET` and the check fails reporting the value `"abc"`, and does not treat the secret as missing

### Requirement: The real env file is ignored and the example file is tracked
`.gitignore` SHALL carry its own rule for the real env file, an active line that is exactly `.env` or `/.env`, so that the rule does not depend on a developer's global ignore file. No ignore rule SHALL match `.env.example`, and git SHALL track it.

#### Scenario: Rules in place
- **WHEN** `.gitignore` has the line `.env`, no rule matches `.env.example` and `.env.example` is tracked
- **THEN** the checks for the rule, for `.env.example` being not ignored and for it being tracked all pass

#### Scenario: The `.env` rule is missing
- **WHEN** the `.env` line is deleted from `.gitignore`
- **THEN** the check that `.gitignore` has a rule for the real env file fails

#### Scenario: The `.env` rule is commented out
- **WHEN** the `.env` line in `.gitignore` becomes `# .env`
- **THEN** the line does not count as a rule and the check that `.gitignore` has a rule for the real env file fails

#### Scenario: The `.env` rule comes from elsewhere
- **WHEN** the `.env` line is deleted from `.gitignore` while a global ignore file ignores `.env`
- **THEN** git still ignores `.env`, and the check that `.gitignore` has a rule for the real env file fails

#### Scenario: A rule ignores the example file
- **WHEN** `.gitignore` gains a rule such as `.env*` that matches `.env.example`
- **THEN** the check that `.env.example` is not ignored by any rule fails

#### Scenario: The example file is untracked
- **WHEN** `.env.example` is removed from git's index
- **THEN** the check that git tracks `.env.example` fails
