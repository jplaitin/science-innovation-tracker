# Testing

## Framework and location

Backend and frontend tests use Vitest. Backend route tests use Supertest. Frontend component and
page tests use React Testing Library with jsdom. The browser smoke test uses Playwright with
Chromium.

- Backend tests: `backend/tests/`
- Frontend tests: `frontend/tests/`
- Browser tests: `frontend/browser-tests/`

## Backend tests

### Unit tests — news service

The news service tests verify:

- Multiple science-query results are mapped into news items.
- Stories without article URLs are skipped.
- Duplicate stories are removed.
- Results are sorted from newest to oldest.
- Invalid provider response structures are rejected.
- Unsuccessful provider HTTP responses and network failures are converted to `NewsProviderError`.

These tests do not depend on the live news provider.

### Integration tests — API routes

Route tests import the Express application and use Supertest without starting the HTTP listener.

Project route tests verify:

- `GET /api/projects` returns `200` and the configured demo project in a JSON array.
- `GET /api/projects/:id` returns `200` and the matching project.
- `GET /api/projects/:id` returns `404` and `{ "error": "Project not found" }` for an unknown ID.

News route tests verify:

- `GET /api/news` returns `200` with a validated news-item array.
- News provider failures return `502` with `{ "error": "News provider unavailable" }`.

## Frontend tests

Frontend component and page tests run in jsdom; they do not launch a browser or make real API
requests.

- `NewsFeed` tests check the empty state and verify article and discussion links.
- `App` tests check the loading state, successful fetched-news state, and error state.
- `fetchNews` tests verify successful validated responses, HTTP error handling, and rejection of
  schema-invalid data using a mocked `fetch`.

## Browser tests

The Playwright smoke test opens the app in Chromium and verifies that a story and its article and
discussion links appear. It intercepts `/api/news` with a controlled response, so it checks the
browser-based frontend flow without depending on the backend or live news provider.

Install the browser once with:

```text
npx playwright install chromium
```

Run the browser smoke test with:

```text
npm run test:e2e --workspace @science-innovation-tracker/frontend
```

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
