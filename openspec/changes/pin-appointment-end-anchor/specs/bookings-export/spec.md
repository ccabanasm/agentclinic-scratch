## MODIFIED Requirements

### Requirement: One row per booking, newest first
The export SHALL contain exactly one row for each booking, ordered by appointment date and time from latest to earliest, with bookings that share an appointment time ordered by `id` from highest to lowest. The `date` column SHALL hold the booking's appointment date and time exactly as the system stores it (for example `2026-05-01T14:00`), except that a stored value that is not of the form `YYYY-MM-DDTHH:MM` SHALL be written with a leading `'`.

#### Scenario: Row contents
- **WHEN** a booking with id 7 for agent "Claude-9000", ailment "Token Anxiety", therapy "Context Window Expansion", appointment time `2026-05-01T14:00` and status `pending` exists
- **THEN** the export contains the row `7,Claude-9000,Token Anxiety,Context Window Expansion,2026-05-01T14:00,pending`

#### Scenario: Latest appointment first
- **WHEN** bookings exist with appointment times `2026-05-01T14:00`, `2026-06-15T09:30` and `2026-05-20T11:00`
- **THEN** the data rows appear in the order `2026-06-15T09:30`, `2026-05-20T11:00`, `2026-05-01T14:00`

#### Scenario: Ties broken by id
- **WHEN** two bookings, ids 9 and 10, share the appointment time `2026-05-01T14:00` and are passed to the export with id 9 first
- **THEN** the row for id 10 appears before the row for id 9

#### Scenario: Stored time that is not a plain date and time
- **WHEN** a booking stored before the booking action checked the shape has the appointment time `=HYPERLINK("http://evil.example/","click")`
- **THEN** its `date` field is written with a leading `'`, so the field is `"'=HYPERLINK(""http://evil.example/"",""click"")"`
- **AND** a booking with the appointment time `2026-05-01T14:00` still has the `date` field `2026-05-01T14:00`

#### Scenario: Stored time with text after a valid date and time
- **WHEN** a booking stored before the booking action checked the shape has the appointment time `2026-05-01T14:00=1`, a valid date and time followed by more text
- **THEN** its `date` field is written with a leading `'`, so the field is `'2026-05-01T14:00=1`
- **AND** a booking with the appointment time `2026-05-01T14:00` still has the `date` field `2026-05-01T14:00`

#### Scenario: Every booking appears once
- **WHEN** the system holds bookings in each of the statuses `pending`, `confirmed` and `complete`
- **THEN** the export has one data row per booking and none is omitted or repeated

### Requirement: Booking appointment times keep the exported shape
The booking action SHALL reject an `appointmentAt` that does not match `YYYY-MM-DDTHH:MM`, with the field error "Please choose a date and time." and without creating a booking, so the `date` column of the export has that shape for every booking created from now on and cannot begin with `=`, `+`, `-` or `@`.

#### Scenario: Formula-shaped appointment time
- **WHEN** an anonymous visitor submits the booking form with valid ids and `appointmentAt` set to `=HYPERLINK("http://evil.example/","click")`
- **THEN** the response carries the `appointmentAt` field error "Please choose a date and time."
- **AND** no booking is created

#### Scenario: Appointment time with text after a valid date and time
- **WHEN** an anonymous visitor submits the booking form with valid ids and `appointmentAt` set to `2026-05-01T14:00,=cmd()`
- **THEN** the response carries the `appointmentAt` field error "Please choose a date and time."
- **AND** no booking is created

#### Scenario: Well-formed appointment time
- **WHEN** a visitor submits the booking form with valid ids and `appointmentAt` set to `2026-05-01T14:00`
- **THEN** a booking is created with that appointment time
