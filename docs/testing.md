# Testing

## Framework and location

Backend tests use Vitest and Supertest. Test files are located in `backend/tests/`.

The frontend does not currently have tests. The `frontend/tests/` directory contains only a
placeholder file.

## Existing backend behavior

The backend route tests import the Express application and use Supertest without starting the HTTP
listener. They verify:

- `GET /api/projects` returns `200` and the configured demo project in a JSON array.
- `GET /api/projects/:id` returns `200` and the project matching the requested ID.
- `GET /api/projects/:id` returns `404` and `{ "error": "Project not found" }` for an unknown ID.

The tests cover API routing through the in-memory project repository.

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

The backend test command is `npm run test --workspace backend`. No frontend test script currently
exists.

## Test conventions

- Use Vitest `describe`, `it`, and `expect` APIs.
- Use Supertest to request the Express `app` directly.
- Keep test fixtures close to the behavior they verify.
- Assert the HTTP status and response body for API route tests.
- Add tests alongside backend behavior in `backend/tests/`.
