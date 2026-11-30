# Frontend

The frontend is a React 19 application built with Vite. It shows science news at `/` and provides a
separate project demo at `/projects` and `/projects/:id`.

## Local development configuration

The Vite development proxy reads `API_PROXY_TARGET` from the repository-root `.env` file. Create
that file from the sample at the repository root:

```powershell
Copy-Item .env.example .env
```

The Vite config loads the root env file explicitly. If `API_PROXY_TARGET` is missing, Vite reports
an error rather than starting without a proxy target.

Frontend API requests use relative paths such as `/api/news`. Vite forwards `/api` requests to
`API_PROXY_TARGET` during local development. This setting is only for the development proxy; in
production, the host must route `/api` requests to the backend.

## Structure

- `index.html` provides the Vite entry document and root DOM element.
- `src/main.tsx` creates the React root and renders `App` in `StrictMode`.
- `src/App.tsx` selects the news or project view and handles loading, error, and not-found states.
- `src/api/news.ts` fetches and validates news items.
- `src/api/projects.ts` fetches and validates project data.
- `src/components/NewsFeed.tsx` renders news stories and their source links.
- `src/components/ProjectList.tsx` and `src/components/ProjectListItem.tsx` render the project list.
- `src/components/ProjectDetails.tsx` renders an individual project's details.
- `vite.config.ts` loads the root env file and configures the development proxy.

## API modules and shared schemas

The API modules use relative URLs so the frontend can use same-origin routing in production:

- `fetchNews()` requests `/api/news` and validates the response with the shared news-item schema.
- `fetchProjects()` requests `/api/projects` and validates the response with
  `projectSchema.array()`.
- `fetchProjectById(id)` requests `/api/projects/:id`, validates successful responses with
  `projectSchema`, and returns `null` for a `404`.

Other unsuccessful responses throw an error containing the HTTP status.

## UI states and navigation

The app displays:

- Loading feedback while data is being fetched.
- An accessible error message when a request fails.
- An empty-state message when the news or project list has no entries.
- A not-found message when a project ID does not exist or the URL is unrecognized.
- The news feed at `/`, with links to each article and its Hacker News discussion.
- The project list at `/projects`, with links to project details.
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
