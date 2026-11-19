# Backend

The backend is an Express 5 application written in TypeScript. It exposes project data over HTTP and
is started independently from the frontend.

## Application structure

- `src/app.ts` creates the Express application, installs JSON body parsing, and mounts project
  routes at `/api/projects`.
- `src/server.ts` reads `PORT` and starts the HTTP listener.
- `src/routes/` contains Express route definitions.
- `src/repositories/` contains data access functions.
- `src/controllers/` and `src/services/` are currently placeholders reserved for later organization.
- `tests/` contains backend integration tests.

The current route module delegates directly to the repository; there is no controller or service
layer in the implemented request path.

## Routes and repository

`projectRoutes.ts` registers `GET /` on the mounted project router. Because the router is mounted at
`/api/projects`, the full endpoint is:

- `GET /api/projects` — returns the complete project array with HTTP 200

The route does not accept query parameters, mutation bodies, or IDs. The `projectRepository.ts`
module contains a private module-level array of `Project` values. `listProjects()` returns that
array and is currently the only repository operation.

### In-memory data limitation

The repository does not use a database or external service. Its sample record is stored in process
memory and is lost when the backend restarts. There is no create, update, delete, search, filtering,
or persistence behavior.

## API behavior and configuration

- The application uses `express.json()` to parse JSON request bodies.
- Successful project responses use a JSON array.
- Project shape validation is supplied by the shared Zod `projectSchema`.
- The server uses `PORT` when provided, otherwise port `3000`.
- The listening message reports the configured port.

There are no custom API middleware or error response formatters. Express supplies standard handling
for unknown routes and framework-level JSON or HTTP errors.

## Package scripts

Run these commands from the repository root:

```text
npm run dev --workspace backend
npm run build --workspace backend
npm run typecheck --workspace backend
npm run test --workspace backend
```

- `dev` runs `src/server.ts` through `tsx watch`.
- `build` compiles `src/**/*.ts` into `backend/dist`.
- `typecheck` checks backend TypeScript without emitting output.
- `test` runs the Vitest tests once.

From the backend directory, the equivalent scripts are available as `npm run dev`, `npm run build`,
`npm run typecheck`, and `npm run test`.
