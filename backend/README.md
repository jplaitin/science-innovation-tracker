# Backend

The backend is an Express 5 API written in TypeScript. It serves science news and a separate
in-memory project demo.

## Local development configuration

The backend development script loads `../.env` from the backend workspace directory. If you do not
already have a root `.env`, create one from `.env.example` at the repository root:

```powershell
if (-not (Test-Path .env)) {
  Copy-Item .env.example .env
}
```

The backend reads `PORT` from the environment. It defaults to `3000` when `PORT` is unset, and
rejects values that are not integers from `1` to `65535`.

In production, the host should provide `PORT`. `API_PROXY_TARGET` is for the Vite development proxy;
it is not read by the backend. Production hosting should route `/api` requests to the backend.

## Application structure

- `src/app.ts` creates the Express application, installs JSON body parsing, and mounts the news and
  project routes.
- `src/server.ts` starts the HTTP listener using the validated port from `src/config/env.ts`.
- `src/config/env.ts` reads and validates `PORT`.
- `src/routes/` contains the Express route definitions.
- `src/services/newsService.ts` retrieves and validates stories from the Algolia HN Search API.
- `src/repositories/projectRepository.ts` contains the in-memory project demo data.
- `tests/` contains backend service and route tests.

There is no controller layer in the current request paths.

## API routes

- `GET /api/news` returns science-focused Hacker News stories. If the news provider is unavailable,
  the API returns `502` with `{ "error": "News provider unavailable" }`.
- `GET /api/projects` returns the complete in-memory project array.
- `GET /api/projects/:id` returns a project or `404` with `{ "error": "Project not found" }`.

Project data is not persisted and resets when the backend restarts. The news endpoint depends on the
external Algolia API; routine tests mock or control that dependency.

## Package scripts

Run these commands from the repository root:

```text
npm run dev --workspace backend
npm run build --workspace backend
npm run typecheck --workspace backend
npm run test --workspace backend
```

- `dev` loads the root `.env` with Node's `--env-file` option and starts `src/server.ts` in watch
  mode through the `tsx` import hook.
- `build` compiles `src/**/*.ts` into `backend/dist`.
- `typecheck` checks backend TypeScript without emitting output.
- `test` runs the backend Vitest tests once.

From the backend directory, the equivalent commands are `npm run dev`, `npm run build`,
`npm run typecheck`, and `npm run test`.
