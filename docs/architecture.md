# Architecture

The repository is an npm workspace monorepo with three TypeScript workspaces:

- `backend/` — Express HTTP application
- `frontend/` — React application built with Vite
- `shared/` — Zod schemas and inferred TypeScript types

## Request flow

```text
React App
  -> frontend/src/api/projects.ts
  -> GET /api/projects
  -> Vite development proxy (/api -> http://localhost:3000)
  -> Express app
  -> projectRoutes
  -> projectRepository
  -> in-memory project array
```

The frontend validates the returned JSON with the shared Zod array schema before storing it in React
state.

## Backend

`src/app.ts` creates the Express application, enables JSON body parsing, and mounts `projectRoutes`
at `/api/projects`. `src/server.ts` starts the listener and controls the port.

The implemented route calls `listProjects()` directly. The repository owns the only data for now.
Controller, service, middleware, and configuration directories exist as placeholders but are not
part of the current request path.

## Frontend

`src/main.tsx` mounts `src/App.tsx`. The app owns loading, error, and empty-state UI behavior and
calls the API module once through `useEffect`.

Vite proxies `/api` requests during development, so frontend code can use relative API paths while
Express listens on port `3000`.

## Shared package

The shared workspace compiles Zod schemas and declarations into `shared/dist`. The frontend and
backend consume the package by its workspace name and validate or type the project data through it.
