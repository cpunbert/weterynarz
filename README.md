# Vet Appointment API

REST API for managing veterinary customers, pets, and appointments.

## Requirements

- Node.js `^20.19 || ^22.12 || >=24.0` (required by Prisma 7)
- npm

## Setup

```bash
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

The API listens on `http://localhost:3000` by default. `GET /health` is a
liveness check (no dependencies); `GET /ready` checks the database and returns
`503` when it is unreachable.

## Authentication

Every `/api` route requires a shared API key. Send it as either:

```http
X-API-Key: <key>
```

or:

```http
Authorization: Bearer <key>
```

Configure one or more keys (comma-separated, for rotation) with `API_KEYS`.
If `API_KEYS` is empty, all `/api` requests are rejected with `401`. The
`/health` endpoint is public.

This is a **shared staff credential**: there are no user accounts, roles, or
per-customer authorization. Anyone holding a key has full access, so keep keys
out of source control and rotate them if leaked.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the API with hot reload |
| `npm run build` | Generate the Prisma client and compile to `dist/` |
| `npm start` | Run the compiled server |
| `npm test` | Run the Jest test suite |
| `npm run typecheck` | Type-check without emitting |
| `npm run lint` | Lint `src/` and `tests/` |
| `npm run format` | Format with Prettier |
| `npm run format:check` | Verify formatting |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm run db:migrate:dev` | Create/apply migrations in development |
| `npm run db:seed` | Seed sample data (idempotent) |

## API

All routes are JSON. IDs are UUIDs. Every `/api` route requires the API key
described in [Authentication](#authentication).

List endpoints accept `limit` (1–500, default 100) and `offset` (default 0)
query parameters. Responses contain `count` (items in this page) and `total`
(matching rows overall). Unknown query parameters are rejected with `400`.

### Customers

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/customers` | List customers |
| `POST` | `/api/customers` | Create a customer |
| `GET` | `/api/customers/:id` | Get one customer |
| `PUT` | `/api/customers/:id` | Update a customer |
| `DELETE` | `/api/customers/:id` | Delete a customer |

Create payload: `firstName`, `lastName`, `email`, `phone`.

### Pets

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/pets` | List pets |
| `POST` | `/api/pets` | Create a pet |
| `GET` | `/api/pets/:id` | Get one pet |
| `GET` | `/api/pets/customer/:customerId` | List a customer's pets |
| `PUT` | `/api/pets/:id` | Update a pet |
| `DELETE` | `/api/pets/:id` | Delete a pet |

Create payload: `name`, `species`, `customerId`; optional `breed`, `birthDate`.

### Appointments

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/appointments` | List appointments (filters: `status`, `startDate`, `endDate`, `petId`, `customerId`) |
| `POST` | `/api/appointments` | Create an appointment |
| `GET` | `/api/appointments/:id` | Get one appointment |
| `PUT` | `/api/appointments/:id` | Update an appointment |
| `DELETE` | `/api/appointments/:id` | Delete an appointment |
| `PATCH` | `/api/appointments/:id/cancel` | Cancel an appointment |

Create payload: `appointmentDate` (future ISO date), `reason`, `petId`,
`customerId`; optional `notes`, `status`
(`scheduled`, `completed`, `cancelled`, `no-show`).

A booking is rejected with `409` when the same pet or customer already has a
non-cancelled appointment within 30 minutes. Creating an appointment always
sets `status` to `scheduled`; use `PUT` or `PATCH .../cancel` to change it.
`petId` and `customerId` cannot be changed after creation.

`GET /api/appointments` validates its filters: `status` must be one of
`scheduled`, `completed`, `cancelled`, `no-show`; `petId`/`customerId` must be
UUIDs; `startDate`/`endDate` must be valid dates with `startDate <= endDate`.

## Environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `NODE_ENV` | `development` | `development`, `test`, or `production` |
| `DATABASE_URL` | `file:./dev.db` | SQLite database location |
| `CORS_ORIGIN` | _(none)_ | Comma-separated browser origins. Empty disables CORS |
| `API_KEYS` | _(none)_ | Comma-separated API keys. Empty rejects all `/api` requests |
| `TRUST_PROXY` | `false` | Set `true` only behind a trusted reverse proxy |
| `JSON_BODY_LIMIT` | `100kb` | Maximum JSON request body size |
| `RATE_LIMIT_MAX` | `100` | Requests per 15-minute window (per process) |
| `LOG_LEVEL` | `info` | `error`, `warn`, `info`, `debug`, or `silent` |

## Tests

Tests use Jest + Supertest against a disposable SQLite database created by
`prisma migrate deploy` before the run. Run them with:

```bash
npm test
```

## Security status

Authentication is a **shared API key** (`X-API-Key` or `Authorization: Bearer`)
on every `/api` route. There are no user accounts or per-customer authorization,
so treat the key as a staff credential. Rotate keys by listing the new key in
`API_KEYS` before removing the old one.

Input validation, mass-assignment protection, CORS defaults, rate limiting,
request-body limits, and centralized error handling are in place. Rate limiting
applies to `/api`; `/health` and `/ready` are exempt so probes are not throttled.
The limiter uses in-memory state, so each process has its own counter (use a
shared store if you run multiple instances). Logs redact email, phone, tokens,
API keys, and similar fields, and emit JSON in production. Do not expose the API
publicly without TLS and key management.
