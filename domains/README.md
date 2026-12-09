# WORLDSERVA DOMAINS — first implementation milestone

This isolated module adds authenticated domain-availability checks through two registrar partners. It does not change the existing sign-in, sign-up, OTP, session-cookie, logout, or Supabase authentication flows.

## Provider strategy

- OpenSRS Horizon (OT&E) — XML/XCP API, double-MD5 request signature.
- CentralNic Reseller OT&E — JSON REST API with HTTP Basic authentication.
- Both adapters are server-only and use environment variables. Credentials must never be sent to the browser.
- No production registrar endpoints are enabled in this milestone.

## API

`POST /api/v1/domains/availability`

Request JSON: `{"domain":"example.com"}`

The request requires an existing WORLDSERVA authenticated session and same-origin POST. The response reports each configured provider separately. An unavailable provider is reported as unconfigured/error; it is never treated as an available domain. The API does not place orders or charge customers.

## Environment variables

OpenSRS Horizon:
- `OPENSRS_USERNAME`
- `OPENSRS_API_KEY`

CentralNic OT&E:
- `CENTRALNIC_USERNAME`
- `CENTRALNIC_PASSWORD`

Provider credentials belong only in the server's secret environment. Do not commit credentials or put them in frontend code.

## Deliberately out of scope

Registration, renewals, transfers, payments, marketplace transactions, customer contact collection, and database writes are not enabled. Those require provider account approval, TLD-specific rules, pricing validation, legal/compliance review, idempotent order handling, and tested payment/webhook flows.

## Verification

Run `npm test`. Tests use mocked HTTP responses and do not contact registrar systems or create domains.
