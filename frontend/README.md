# Frontend

The frontend is a React 19 application built by Vite. It currently provides a single page that lists
science and innovation projects returned by the backend.

## Structure

- `index.html` provides the Vite entry document and root DOM element.
- `src/main.tsx` creates the React root and renders `App` in `StrictMode`.
- `src/App.tsx` owns project-loading state and renders the project list.
- `src/api/projects.ts` contains the frontend API module for project requests.
- `vite.config.ts` enables the React plugin and proxies `/api` requests to `http://localhost:3000`.
- `src/components/`, `src/features/`, `src/hooks/`, and `src/pages/` are reserved directories that
  do not yet contain implementation files.

## API module and shared schemas

`fetchProjects()` in `src/api/projects.ts` requests `/api/projects`. It:

1. Checks for a successful HTTP response.
2. Throws an error containing the HTTP status for unsuccessful responses.
3. Parses the response body as unknown JSON.
4. Validates it with `projectSchema.array()` from `@science-innovation-tracker/shared`.

The frontend also imports the `Project` TypeScript type from the shared package. This keeps the UI
and API data shape aligned with backend and package validation.

## UI states

The app handles three main states:

- Loading: shows `Loading projects...` while `projects` is `null` and no error is present.
- Error: shows an accessible alert with the fetch or HTTP error message.
- Empty: shows `No projects found.` when the validated response is an empty array.

When projects are available, the app renders each project title, summary, category, status, and lead
organization.

## Package scripts

Run these commands from the repository root:

```text
npm run dev --workspace frontend
npm run typecheck --workspace frontend
npm run build --workspace frontend
```

- `dev` starts the Vite development server.
- `typecheck` runs `tsc --noEmit`.
- `build` first type-checks and then creates the Vite production build.

From the frontend directory, the equivalent scripts are available as `npm run dev`,
`npm run typecheck`, and `npm run build`.
