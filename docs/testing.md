# Testing

## Framework and location

Backend tests use Vitest and Supertest. Test files are located in `backend/tests/`.

The frontend does not currently have any tests. The `frontend/tests/` directory contains only a
placeholder file.

## Existing backend behavior

The implemented test suite verifies `GET /api/projects` by importing the Express application and
making a Supertest request without starting the HTTP listener.

The test expects:

- HTTP status `200`
- A JSON array containing the configured demo project
- The exact demo project fields and values

This test covers the route's integration from Express application routing through the in-memory
repository.

## Verification commands

Run from the repository root:

```text
npm run test --workspace backend
npm run typecheck --workspace shared
npm run typecheck --workspace backend
npm run typecheck --workspace frontend
npm run build --workspace shared
npm run build --workspace backend
npm run build --workspace frontend
```

The existing test command is `npm run test --workspace backend`. No frontend test script currently
exists.

## Test conventions

- Use Vitest `describe`, `it`, and `expect` APIs.
- Use Supertest to request the Express `app` directly.
- Keep test fixtures close to the behavior they verify.
- Assert the HTTP status and response body for API route tests.
- Add tests alongside backend behavior in `backend/tests/`.
