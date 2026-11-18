# dashboard-summary Specification

## Purpose
Gives clinic staff the state of the clinic at a glance on the staff dashboard: a "Clinic at a glance" section above the booking list with the number of bookings, the count in each status, the most booked therapy and the next appointment, and the rules that compute those figures from the bookings and the current local time.

## Requirements

### Requirement: Dashboard shows a Clinic at a glance section above the booking list
The staff dashboard SHALL show a section headed "Clinic at a glance" above the booking list. When there is at least one booking, the section SHALL show the total number of bookings, the number of bookings in each of the statuses `pending`, `confirmed` and `complete`, the top therapy with its count, and the next appointment.

#### Scenario: Section with bookings
- **WHEN** a signed-in staff member opens the dashboard and there are 3 bookings: 1 `pending`, 1 `confirmed` and 1 `complete`
- **THEN** a section headed "Clinic at a glance" appears before the booking list
- **AND** it shows the labels "Total", "Pending", "Confirmed", "Complete", "Top therapy" and "Next appointment" with their values, 3, 1, 1, 1, the top therapy's name and count, and the next appointment

#### Scenario: A status with no bookings shows 0
- **WHEN** there are bookings but none is `complete`
- **THEN** the "Complete" count reads 0

### Requirement: Summary counts every booking by status
The total SHALL equal the number of bookings. The count for each of `pending`, `confirmed` and `complete` SHALL equal the number of bookings in that status, and all three counts SHALL always be present, 0 for a status no booking has. A booking counts whatever its `appointment_at` holds.

#### Scenario: Counts by status
- **WHEN** the bookings are two `pending`, one `confirmed` and no `complete`
- **THEN** the total is 3 and the counts are `pending` 2, `confirmed` 1 and `complete` 0

#### Scenario: A booking with an unusual appointment time still counts
- **WHEN** a booking's `appointment_at` is not of the form `YYYY-MM-DDTHH:MM`
- **THEN** it counts in the total and in the count for its status

### Requirement: Summary names the most booked therapy
The top therapy SHALL be the therapy name that appears on the most bookings, shown with that number. When two or more therapy names tie, the one that sorts first by a plain, case-sensitive string comparison of the names (so `Zen` comes before `apple`) SHALL be the top therapy. Every booking counts toward its therapy, whatever its status or `appointment_at`.

#### Scenario: Most booked therapy
- **WHEN** "Prompt Detox" is on 3 bookings and "Context Window Expansion" is on 2
- **THEN** the top therapy is "Prompt Detox" with count 3

#### Scenario: A tie goes to the name that sorts first
- **WHEN** "Zen" and "apple" are each on 2 bookings and no therapy is on more
- **THEN** the top therapy is "Zen" with count 2

#### Scenario: Bookings with an unusual appointment time count toward the top therapy
- **WHEN** 2 bookings of "Prompt Detox" have an `appointment_at` that is not of the form `YYYY-MM-DDTHH:MM` and 1 booking of "Zen" has a valid one
- **THEN** the top therapy is "Prompt Detox" with count 2

### Requirement: Only an open, well-formed, upcoming booking can be the next appointment
The next appointment SHALL be shown with its agent, its therapy and its time. A booking is a candidate for it only when its status is not `complete`, its `appointment_at` is exactly of the form `YYYY-MM-DDTHH:MM` (digits, with no other character before, between or after), and it is the same as the current local time or later. A booking whose `appointment_at` has any other form SHALL never be the next appointment.

#### Scenario: An appointment at exactly the current time is due
- **WHEN** it is 2026-11-08T10:00 and the only open booking is at 2026-11-08T10:00
- **THEN** that booking is the next appointment

#### Scenario: An appointment one minute ago is not due
- **WHEN** it is 2026-11-08T10:00 and the only open booking is at 2026-11-08T09:59
- **THEN** there is no next appointment

#### Scenario: A complete booking is never the next appointment
- **WHEN** the earliest booking in the future is `complete` and a later one is `pending`
- **THEN** the later `pending` booking is the next appointment

#### Scenario: An unusual appointment time is never the next appointment
- **WHEN** a `pending` booking's `appointment_at` is `""`, `2026-12-01`, `=2026-12-01T09:00` or `2026-12-01T09:00:00`, and another `pending` booking is at 2026-12-02T09:00 after the current time
- **THEN** the booking at 2026-12-02T09:00 is the next appointment

#### Scenario: No upcoming appointment
- **WHEN** there are bookings but every one is `complete`, past or has an unusual `appointment_at`
- **THEN** the section shows the counts and the top therapy, and in place of the next appointment says there is no upcoming appointment

### Requirement: The earliest candidate is the next appointment
Of the candidates the one with the earliest `appointment_at` SHALL be the next appointment. When two candidates share that time, the one with the lower `id` SHALL be, ids compared as numbers.

#### Scenario: Earliest upcoming appointment wins
- **WHEN** it is 2026-11-08T10:00 and the bookings are `pending` at 2026-11-09T09:00, `confirmed` at 2026-11-08T15:30 and `pending` at 2026-11-07T09:00
- **THEN** the next appointment is the one at 2026-11-08T15:30

#### Scenario: Same time goes to the lower id
- **WHEN** two open bookings share the earliest future time and have ids 9 and 10
- **THEN** the booking with id 9 is the next appointment, whatever order they were read in

### Requirement: Summary uses the server's local time as now
The current time the summary compares appointments against SHALL be the server's local date and time at the request, to the minute, written as `YYYY-MM-DDTHH:MM`. It SHALL NOT be UTC. It is a plain local time, as `appointment_at` is, so it is correct for staff in the server's time zone.

#### Scenario: Local time east of UTC
- **WHEN** the dashboard is requested at 2026-11-06T23:30Z and the server's time zone is Asia/Tokyo
- **THEN** the summary is computed with the current time 2026-11-07T08:30

#### Scenario: Local time west of UTC
- **WHEN** the dashboard is requested at 2026-11-06T00:30Z and the server's time zone is America/Sao_Paulo
- **THEN** the summary is computed with the current time 2026-11-05T21:30

### Requirement: Summary with no bookings says so
When there are no bookings the section SHALL say there are no bookings and SHALL NOT show the total, the status counts, the top therapy or the next appointment, with or without a value.

#### Scenario: Empty clinic
- **WHEN** a signed-in staff member opens the dashboard and there are no bookings
- **THEN** the "Clinic at a glance" section says "No bookings yet."
- **AND** it shows no zero counts and no empty "Top therapy" or "Next appointment" field

### Requirement: Computing the summary leaves the bookings unchanged
Computing the summary SHALL NOT change the list of bookings it reads, their order or any booking in it, so the booking list below the section shows the same rows in the same order as without the summary.

#### Scenario: Booking list unaffected
- **WHEN** the summary is computed from bookings listed in a given order
- **THEN** the list, its order and every booking in it are the same afterwards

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
