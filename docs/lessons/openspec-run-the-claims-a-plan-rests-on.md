+++
globs = ["openspec/changes/**/design.md", "openspec/changes/**/proposal.md"]
audience = ["planner", "reviewer"]
tags = ["openspec", "planning", "security", "verification"]
sources = [2]
recorded = 2026-11-06
+++

Before a proposal or design says something is out of scope, unchanged or safe, run the path it depends on instead of reading the code. Two plans in this project got it wrong. A risk section said exported values come from seed data, but a column came from a form field that the action only checks for non-empty, so an anonymous POST put a spreadsheet formula in the export; trace every exported or rendered column back to the input that fills it. A plan kept the staff login 'unchanged' and added a link only reachable after login, but the login route was nested under `dashboard.tsx`, whose loader redirected the login page to itself; build the app and walk the path the user takes to the new feature. Likewise, state facts about the test setup (what can be imported, what is mocked) only after checking the existing tests, and close an open question when a quick experiment answers it. A test that mocks a collaborator must not pin behaviour the owner said stays open, such as an anonymous 200: mock the auth module so the tests hold whether or not a check is added, and say which kinds of later check (session or token) the mock covers.
