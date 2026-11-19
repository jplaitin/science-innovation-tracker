# Science & Innovation Tracker

Science & Innovation Tracker is a TypeScript monorepo containing a React interface and an Express
API. The current application loads a small sample of science and innovation project data and
displays it in a single project list.

## Implemented features

- Express API endpoint at `GET /api/projects`
- Shared Zod schema for validating project records
- In-memory project repository with one demo project
- React UI that loads the project list and renders loading, error, and empty states
- Vite development proxy from `/api` to the backend
- Backend route tests with Vitest and Supertest

Project data is held in memory and resets whenever the backend restarts. There is currently no
database or persistent storage.

## Prerequisites

- Node.js 24 (the root package requires `>=24 <25`)
- npm with npm workspaces support

## Installation and setup

From the repository root:

```text
npm install
npm run build --workspace shared
```

The shared package publishes compiled JavaScript and declarations from `shared/dist`; building it
makes those package exports available to the backend and frontend.

## Development commands

Run the frontend and backend in separate terminals from the repository root:

```text
npm run dev --workspace backend
npm run dev --workspace frontend
```

The backend listens on port `3000` by default. The frontend Vite server proxies `/api` requests to
`http://localhost:3000`.

## Verification commands

```text
npm run typecheck --workspace shared
npm run typecheck --workspace backend
npm run typecheck --workspace frontend
npm run test --workspace backend
npm run build --workspace shared
npm run build --workspace backend
npm run build --workspace frontend
```

## Documentation

- [Backend documentation](./backend/README.md)
- [Frontend documentation](./frontend/README.md)
- [Shared package documentation](./shared/README.md)
- [Architecture](./docs/architecture.md)
- [API documentation](./docs/api.md)
- [Testing](./docs/testing.md)
