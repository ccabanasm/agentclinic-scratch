## MODIFIED Requirements

### Requirement: Booking list has its own Bookings heading below the summary
The staff dashboard SHALL put a level-2 heading named "Bookings" directly above the booking list, after the "Clinic at a glance" section, so that the list is not read as part of the summary section. The heading SHALL be present whether or not there are bookings.

#### Scenario: Bookings heading sits between the summary and the list
- **WHEN** a signed-in staff member opens the dashboard and there is at least one booking
- **THEN** the page has a heading of level 2 named "Bookings"
- **AND** it comes after the heading "Clinic at a glance" and its section, and the booking list is the next element after it, with no element between them

#### Scenario: Bookings heading stays when there are no bookings
- **WHEN** a signed-in staff member opens the dashboard and there are no bookings
- **THEN** the page still has a heading of level 2 named "Bookings", after the "Clinic at a glance" section and directly before the booking list's empty message, with no element between them

#### Scenario: Bookings is the only heading of that name and is level 2
- **WHEN** a signed-in staff member opens the dashboard
- **THEN** the page has exactly one heading named "Bookings", and its level is 2
