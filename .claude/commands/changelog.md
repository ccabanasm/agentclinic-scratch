Update CHANGELOG.md in the project root with entries for any commits not yet recorded there.

Steps:

1. Run `git log --pretty=format:"%ad|%s" --date=short` to get the full commit history.

2. Read CHANGELOG.md if it already exists. Identify the most recent date heading present so you know where to stop when scanning commits.

3. Collect every commit that is newer than the last recorded date (or all commits if the file does not exist). Skip merge commits (subject starts with "Merge ").

4. Group the collected commits by date (YYYY-MM-DD), most recent date first.

5. Write or prepend the new entries using this format — no extra commentary, just the file:

```
## YYYY-MM-DD

- <commit subject>
- <commit subject>
```

6. If the file already existed, place the new date sections above the existing content. Do not duplicate entries that are already present.

7. Save the file and confirm how many new entries were added.