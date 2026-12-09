# Science & Innovation Tracker

Science & Innovation Tracker is a read-only feed for discovering published stories about science and
innovation. Stories are retrieved from Hacker News submissions through Algolia's HN Search API. The
feed links to the original article and the Hacker News discussion.

## Current features

- `GET /api/news` retrieves science-focused Hacker News stories, removes duplicate stories, and
  returns the newest first.
- The frontend displays article links and Hacker News discussion links.
- `GET /api/projects` and `GET /api/projects/:id` provide a separate project demo backed by
  in-memory data.
- Shared Zod schemas define and validate project and news-item data.

## News source and limitations

Hacker News is a community-submitted source, not a scientific fact-checking service. Algolia's
search results can be noisy or incomplete, and the external API's availability is not guaranteed.
Stories are read-only; users cannot create or publish news through this app.

The project demo is not persisted: its in-memory data resets when the backend restarts.

## Run locally

Use Node.js 24. From the repository root, create a local `.env` from the sample if you do not
already have one, then install dependencies:

```powershell
if (-not (Test-Path .env)) {
  Copy-Item .env.example .env
}
npm install
```

The root `.env` sets `PORT` for the backend and `API_PROXY_TARGET` for Vite's local development
proxy. `.env` is ignored by Git; keep local values there and commit changes to `.env.example`
instead.

In separate terminals, start the backend and frontend:

```powershell
npm run dev --workspace backend
```

```powershell
npm run dev --workspace frontend
```

Vite forwards local `/api` requests to `API_PROXY_TARGET` (by default, `http://localhost:3000`). The
frontend sends relative requests such as `/api/news`; in production, configure the hosting
environment to route `/api` requests to the backend. `API_PROXY_TARGET` is only for local Vite
development.

## Checks

Run the repository checks from the root:

```powershell
npm run verify
npm run format
```

`npm run verify` checks formatting, builds the workspaces, runs type-checking, and executes unit and
integration tests. It also runs `npm run format:check` as part of formatting verification.

Use `npm run format` to apply Prettier formatting. Linting is not currently configured because the
available `typescript-eslint` version does not support this project's TypeScript 7 version.

See [Testing](./docs/testing.md) for test coverage and commands, and
[Release and maintenance](./docs/release.md) for CI checks, branch and promotion guidance,
configuration, and maintenance practices.
