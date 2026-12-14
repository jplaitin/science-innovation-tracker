# Architecture

The repository is an npm-workspace monorepo with three TypeScript workspaces:

- `backend/` — Express HTTP application
- `frontend/` — React application built with Vite
- `shared/` — Zod news schema and inferred TypeScript type

## News request flow

```text
React App
  -> frontend/src/api/news.ts
  -> GET /api/news
  -> Vite development proxy (/api -> http://localhost:3000)
  -> Express app
  -> newsRoutes
  -> fetchScienceNews in newsService
  -> Algolia HN Search API
```

The backend requests Hacker News stories for five configured science-focused topics. It validates
the provider response, maps stories into the shared `NewsItem` contract, deduplicates by story ID,
and sorts the results newest first. The frontend validates the returned array with the shared
`newsItemSchema` before rendering it in the news feed.

If an upstream request fails or its response cannot be validated, the service raises a provider
error and `GET /api/news` returns `502 Bad Gateway`. The backend does not silently substitute
placeholder data.

Hacker News is community-submitted and is not a scientific fact-checking service. Algolia's
availability is not guaranteed, so the provider logic is kept in a backend service rather than the
route.

## Backend

`src/app.ts` creates the Express application, enables JSON body parsing, exposes a health check at
`/healthz`, and mounts `newsRoutes` at `/api/news`. `src/server.ts` starts the listener and controls
the port.

`newsRoutes` delegates to `newsService`, which owns the Algolia integration and provider-response
validation.

## Frontend

`src/main.tsx` mounts `src/App.tsx`. The app owns loading, error, and not-found UI behavior.
`src/api/news.ts` fetches the news endpoint. Vite proxies relative `/api` requests to Express on
port `3000` during development.

## Shared package

The shared workspace provides the Zod `newsItemSchema` and inferred `NewsItem` type. The backend
uses the schema when mapping provider data, and the frontend uses it to validate API responses.
