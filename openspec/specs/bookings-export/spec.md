# bookings-export Specification

## Purpose
Gives the clinic's spreadsheet integration a plain CSV file of every booking, at a fixed URL it can fetch on a schedule with a shared secret, and gives staff a link to the same file. It also holds the shape of appointment time the booking form accepts, the form announcing its field errors, and the staff login page being reachable.

## Requirements

### Requirement: Export URL returns bookings as a CSV download
The system SHALL serve every booking as CSV at `/dashboard/export.csv`, with the response header `Content-Type: text/csv; charset=utf-8` and a `Content-Disposition` header of type `attachment` whose filename is `bookings-<YYYY-MM-DD>.csv`, where the date is the current UTC date at the time of the request.

#### Scenario: Response headers
- **WHEN** an authorised client requests `/dashboard/export.csv` on 2026-11-06 (UTC)
- **THEN** the response has status 200
- **AND** its `Content-Type` is `text/csv; charset=utf-8`
- **AND** its `Content-Disposition` is `attachment; filename="bookings-2026-11-06.csv"`

#### Scenario: Filename uses the UTC date east of UTC
- **WHEN** an authorised client requests the export at 23:30 UTC on 2026-11-06 and the server's local time zone is Asia/Tokyo
- **THEN** the filename in `Content-Disposition` is `bookings-2026-11-06.csv`

#### Scenario: Filename uses the UTC date west of UTC
- **WHEN** an authorised client requests the export at 00:30 UTC on 2026-11-06 and the server's local time zone is America/Sao_Paulo
- **THEN** the filename in `Content-Disposition` is `bookings-2026-11-06.csv`

### Requirement: Export requires a staff session or the export token
The export SHALL be served only to a request that carries a signed-in staff session or the header `Authorization: Bearer <token>` where `<token>` equals the server's `EXPORT_TOKEN`. Any other request SHALL get status 401 with a `WWW-Authenticate: Bearer` header and no CSV, not a redirect. When `EXPORT_TOKEN` is unset or empty, no token SHALL be accepted. A token in the query string SHALL NOT be accepted.

#### Scenario: No credential
- **WHEN** a client with no session cookie and no `Authorization` header requests `/dashboard/export.csv`
- **THEN** the response has status 401 and the body holds no booking

#### Scenario: Wrong token
- **WHEN** a client sends `Authorization: Bearer` followed by a value other than `EXPORT_TOKEN`
- **THEN** the response has status 401

#### Scenario: Token not configured
- **WHEN** `EXPORT_TOKEN` is unset and a client sends `Authorization: Bearer ` with an empty or any other value
- **THEN** the response has status 401

#### Scenario: Correct token
- **WHEN** a client sends `Authorization: Bearer` followed by the value of `EXPORT_TOKEN`
- **THEN** the response has status 200 and carries the CSV

#### Scenario: Signed-in staff
- **WHEN** a client with a valid staff session cookie requests the export
- **THEN** the response has status 200 and carries the CSV

### Requirement: Export has a header row and six columns
The first line of the export SHALL be a header row naming the columns `id`, `agent`, `ailment`, `therapy`, `date` and `status`, in that order. The export SHALL NOT contain patient name or contact email columns.

#### Scenario: Header row
- **WHEN** the export is generated
- **THEN** its first line is `id,agent,ailment,therapy,date,status`

#### Scenario: Header row with no bookings
- **WHEN** the export is generated and there are no bookings
- **THEN** the export contains the header row and no other rows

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

### Requirement: Values are quoted per RFC 4180
The export SHALL separate fields with commas and end every line, including the last, with CRLF. A field that contains a comma, a double quote, a carriage return or a line feed SHALL be enclosed in double quotes, with each double quote inside it doubled. Any other field SHALL be written as is, without quotes.

#### Scenario: Field with a comma
- **WHEN** a booking's therapy name is `Rest, Relaxation`
- **THEN** that field is written as `"Rest, Relaxation"`

#### Scenario: Field with a double quote
- **WHEN** a booking's agent name is `The "Oracle"`
- **THEN** that field is written as `"The ""Oracle"""`

#### Scenario: Field with a line break
- **WHEN** a booking's ailment name contains a line feed between two words
- **THEN** that field is enclosed in double quotes and the line feed stays inside them, so the row is still one record

#### Scenario: Field with a carriage return
- **WHEN** a booking's ailment name contains a carriage return
- **THEN** that field is enclosed in double quotes and the carriage return stays inside them

#### Scenario: Plain field is not quoted
- **WHEN** a booking's agent name is `BERT-icus`
- **THEN** that field is written as `BERT-icus`, without quotes

#### Scenario: Line endings
- **WHEN** the export is generated
- **THEN** the header row and every data row, including the last, end with CRLF

### Requirement: Staff dashboard links to the export
The staff dashboard SHALL show a link labelled "Download CSV" that points to `/dashboard/export.csv`.

#### Scenario: Link on the dashboard
- **WHEN** a signed-in staff member opens the staff dashboard
- **THEN** the page contains a link labelled "Download CSV" whose target is `/dashboard/export.csv`

#### Scenario: Link shown with no bookings
- **WHEN** a signed-in staff member opens the staff dashboard and there are no bookings
- **THEN** the "Download CSV" link is still shown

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

### Requirement: Booking form errors are announced and reachable
When the booking action returns a field error, `BookingForm` SHALL mark that control `aria-invalid="true"`, link its error text to it with `aria-describedby`, and focus the first control with an error. The `datetime-local` input SHALL have `max="9999-12-31T23:59"`, so the browser refuses a year of more than four digits before submit.

#### Scenario: Time error
- **WHEN** the form is rendered with an `appointmentAt` error
- **THEN** the time input has `aria-invalid="true"` and an `aria-describedby` that names the element holding the error text

#### Scenario: First invalid control gets focus
- **WHEN** the form is rendered with errors on the therapy and the time
- **THEN** the therapy select has focus and the time input does not

### Requirement: Staff login page is reachable without a session
The staff login page at `/dashboard/login` SHALL respond with status 200 to an anonymous GET, and SHALL NOT be wrapped by the staff dashboard route's loader, so that staff can sign in and reach the dashboard and its "Download CSV" link.

#### Scenario: Anonymous GET of the login page
- **WHEN** a client with no staff session requests `/dashboard/login`
- **THEN** the response has status 200 and is not a redirect

#### Scenario: Login route is not nested under the dashboard
- **WHEN** the route files under `app/routes/` are listed
- **THEN** the staff login route is `dashboard_.login.tsx` and there is no `dashboard.login.tsx`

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

### Requirement: Signed-in staff skip the login page
The staff login page at `/dashboard/login` SHALL redirect a request that carries a valid staff session to `/dashboard` with status 302, so that a signed-in staff member is not shown the sign-in form again.

#### Scenario: Signed-in staff member requests the login page
- **WHEN** a client with a staff session requests `/dashboard/login`
- **THEN** the response is a 302 redirect whose `Location` is `/dashboard`
