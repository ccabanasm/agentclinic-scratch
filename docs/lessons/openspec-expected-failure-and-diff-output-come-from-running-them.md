+++
globs = ["openspec/changes/**/tasks.md", "openspec/changes/**/design.md"]
audience = ["planner", "reviewer", "implementer"]
tags = ["openspec", "verification", "mutation-check", "git-diff"]
sources = [84]
recorded = 2026-11-17
+++

When a task says where a mutation must fail, or what `git diff` will show, write the expected output from a run of it, not from reading the code. In fix-issue-79 the plan said that moving `<h2>Bookings</h2>` above the section would fail 'from the `compareDocumentPosition` assertion'. The edited test had three such assertions, and the first one, the heading after 'No bookings yet.', threw before the section-FOLLOWING assertion ran. So design.md's reason for keeping that assertion ('it is what catches a heading moved above the section') was wrong for the empty case. The same plan said `git diff -U0` would show the `<h2>` line removed and added. For a swap of two adjacent lines git reports the `</section>` line moving, and the `<h2>` line is not in the diff. Rules: apply each mutation to a scratch copy and name the first assertion that throws, by its expression, never by a family of assertions. When a later assertion in the same test cannot be reached by any planned mutation, say why it stays (for example, to match a sibling test) and do not claim it catches a defect. For a diff check, run `git diff -U0` on the planned edit and write the hunks as git prints them, and add a `sed -n '<a>,<b>p'` line check on the final order of the lines.
