# Frontend

The frontend is a React 19 application built with Vite. It displays a project list and supports
viewing an individual project at `/projects/:id`.

## Structure

- `index.html` provides the Vite entry document and root DOM element.
- `src/main.tsx` creates the React root and renders `App` in `StrictMode`.
- `src/App.tsx` resolves the current URL, loads project data, and renders loading, error, not-found,
  list, or detail content.
- `src/api/projects.ts` contains the API functions for fetching the project list and a project by
  ID.
- `src/components/ProjectList.tsx` renders the project list and its empty state.
- `src/components/ProjectListItem.tsx` renders a project summary with a link to its detail page.
- `src/components/ProjectDetails.tsx` renders an individual project's details.
- `vite.config.ts` enables the React plugin and proxies `/api` requests to `http://localhost:3000`.

## API module and shared schemas

`src/api/projects.ts` provides two functions:

- `fetchProjects()` requests `/api/projects`, checks the HTTP response, and validates the JSON array
  with `projectSchema.array()`.
- `fetchProjectById(id)` requests `/api/projects/:id`, validates a successful response with
  `projectSchema`, and returns `null` when the API responds with `404`. Other unsuccessful responses
  throw an error containing the HTTP status.

Both functions use the shared schema package to keep frontend data aligned with the backend. The
frontend also uses the shared `Project` type.

## UI states and navigation

The app displays:

- Loading feedback while project data is being fetched.
- An accessible error message when a request fails.
- An empty-state message when the project list has no entries.
- A not-found message when a project ID does not exist or the URL is unrecognized.
- A list of project summaries at `/`, with links to each project's detail page.
- Project details at `/projects/:id`, with a link back to the list.

The app uses URL paths without a client-side routing library. The web server serving the frontend
must serve the app entry page for `/projects/:id` URLs so direct navigation and page refreshes work.

## Package scripts

Run these commands from the repository root:

```text
npm run dev --workspace frontend
npm run typecheck --workspace frontend
npm run build --workspace frontend
```

- `dev` starts the Vite development server.
- `typecheck` runs `tsc --noEmit`.
- `build` type-checks and creates the Vite production build.

From the frontend directory, the equivalent commands are `npm run dev`, `npm run typecheck`, and
`npm run build`.
