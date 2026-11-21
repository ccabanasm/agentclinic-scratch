## ADDED Requirements

### Requirement: Signed-in staff skip the login page
The staff login page at `/dashboard/login` SHALL redirect a request that carries a valid staff session to `/dashboard` with status 302, so that a signed-in staff member is not shown the sign-in form again.

#### Scenario: Signed-in staff member requests the login page
- **WHEN** a client with a staff session requests `/dashboard/login`
- **THEN** the response is a 302 redirect whose `Location` is `/dashboard`
