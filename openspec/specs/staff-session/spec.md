# staff-session Specification

## Purpose
Holds how the staff session cookie is issued, so that staff sign-in is protected in transit in every environment that is not a development one.

## Requirements

### Requirement: Staff session cookie is Secure outside development
The staff session cookie SHALL carry the `Secure` attribute whenever `NODE_ENV` is not `development` or `test`, which includes `production`, `staging`, any other value and an unset `NODE_ENV`. It SHALL NOT carry `Secure` when `NODE_ENV` is `development` or `test`. The rule is the one that decides whether the session secret may fall back to a development value.

#### Scenario: Production
- **WHEN** `NODE_ENV` is `production` with a `SESSION_SECRET` and a staff session is created
- **THEN** the `Set-Cookie` header of the response includes `Secure`

#### Scenario: Unknown environment name
- **WHEN** `NODE_ENV` is `staging` with a `SESSION_SECRET` and a staff session is created
- **THEN** the `Set-Cookie` header of the response includes `Secure`

#### Scenario: NODE_ENV unset
- **WHEN** `NODE_ENV` is unset with a `SESSION_SECRET` and a staff session is created
- **THEN** the `Set-Cookie` header of the response includes `Secure`

#### Scenario: Development
- **WHEN** `NODE_ENV` is `development` and a staff session is created
- **THEN** the `Set-Cookie` header of the response does not include `Secure`

#### Scenario: Test
- **WHEN** `NODE_ENV` is `test` and a staff session is created
- **THEN** the `Set-Cookie` header of the response does not include `Secure`

### Requirement: Secure rule and secret fallback agree on every NODE_ENV
For every `NODE_ENV` value, the staff session cookie SHALL be `Secure` exactly when the app refuses to sign it with a fallback secret. A process that starts only because it was given a real `SESSION_SECRET` SHALL therefore issue a `Secure` cookie unless `NODE_ENV` is `development` or `test`.

#### Scenario: Non-development environment with a real secret
- **WHEN** `NODE_ENV` is `staging`, `SESSION_SECRET` is set and the app loads
- **THEN** the app loads, and a created staff session's `Set-Cookie` header includes `Secure`

#### Scenario: Non-development environment without a secret
- **WHEN** `NODE_ENV` is `staging` and `SESSION_SECRET` is unset
- **THEN** the app refuses to load, as before, and issues no cookie

#### Scenario: Development environment without a secret
- **WHEN** `NODE_ENV` is `development` or `test` and `SESSION_SECRET` is unset
- **THEN** the app loads with the development fallback and the cookie it issues does not include `Secure`
