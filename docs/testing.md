# Testing

## Framework and location

Backend tests use Vitest and Supertest. Test files are located in `backend/tests/`.

The frontend does not currently have tests. The `frontend/tests/` directory contains only a
placeholder file.

## Existing backend behavior

The backend route tests import the Express application and use Supertest without starting the HTTP
listener.

### Project routes

The project route tests verify:

- `GET /api/projects` returns `200` and the configured demo project in a JSON array.
- `GET /api/projects/:id` returns `200` and the project matching the requested ID.
- `GET /api/projects/:id` returns `404` and `{ "error": "Project not found" }` for an unknown ID.

### News service

The news service tests verify:

- Multiple science-query results are mapped into news items.
- Stories without article URLs are skipped.
- Duplicate stories are removed.
- Results are sorted from newest to oldest.
- Invalid provider response structures are rejected.
- Unsuccessful provider HTTP responses are converted to `NewsProviderError`.
- Network failures are converted to `NewsProviderError`.

### News routes

The news route tests verify:

- `GET /api/news` returns `200` with a validated news-item array.
- News provider failures return `502` with
  `{ "error": "News provider unavailable" }`.

## Verification commands

Run from the repository root:

```text
npm test
npm run typecheck
npm run build
npm run verify
npm run format:check
```

`npm run verify` runs the build, type-check, and backend test commands. It does not currently run
the formatting check or linting.

## Linting status

Linting is not currently configured: there is no ESLint configuration, lint script, or installed
ESLint toolchain.

An attempt to install `typescript-eslint@8.74.0` was rejected by npm because its TypeScript peer
dependency range is `>=4.8.4 <6.1.0`, while this project uses TypeScript `7.0.2`. TypeScript 7 is
outside the versions supported by typescript-eslint, as documented in its
[dependency version policy](https://typescript-eslint.io/users/dependency-versions/).

Do not bypass this conflict with `--force` or `--legacy-peer-deps`; that would install an
unsupported combination. Revisit ESLint when typescript-eslint supports the project's TypeScript
version, or after selecting and verifying a compatible alternative.