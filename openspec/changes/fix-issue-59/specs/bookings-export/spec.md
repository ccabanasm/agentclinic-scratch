## MODIFIED Requirements

### Requirement: Staff login page has an h1 as its main heading
The staff login page SHALL title itself "Staff Login" with a level-1 heading, so that the page has a main heading as the site's other pages do, and that SHALL be its only level-1 heading: the page has exactly one level-1 heading, named "Staff Login". The page SHALL NOT also carry "Staff Login" as a heading of another level.

#### Scenario: Title is a level-1 heading
- **WHEN** the staff login page is rendered
- **THEN** it has exactly one heading of level 1, and that heading is named "Staff Login"

#### Scenario: Title is not a level-2 heading
- **WHEN** the staff login page is rendered
- **THEN** it has no heading of level 2 named "Staff Login"

#### Scenario: Heading stays after a failed login
- **WHEN** the staff login page is rendered with an "Invalid password." error
- **THEN** it still has exactly one heading of level 1, and that heading is named "Staff Login", and the error is announced as before
