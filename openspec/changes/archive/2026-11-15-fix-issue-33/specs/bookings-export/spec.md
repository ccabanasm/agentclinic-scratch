## ADDED Requirements

### Requirement: Staff login page has an h1 as its main heading
The staff login page SHALL title itself "Staff Login" with a level-1 heading, so that the page has a main heading as the site's other pages do. The page SHALL NOT also carry "Staff Login" as a heading of another level.

#### Scenario: Title is a level-1 heading
- **WHEN** the staff login page is rendered
- **THEN** it has a heading of level 1 named "Staff Login"

#### Scenario: Title is not a level-2 heading
- **WHEN** the staff login page is rendered
- **THEN** it has no heading of level 2 named "Staff Login"

#### Scenario: Heading stays after a failed login
- **WHEN** the staff login page is rendered with an "Invalid password." error
- **THEN** it still has a heading of level 1 named "Staff Login", and the error is announced as before
