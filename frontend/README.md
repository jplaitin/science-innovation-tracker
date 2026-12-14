# Frontend

The frontend is a React 19 application built with Vite. It shows science news at `/`.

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
- `src/App.tsx` loads the news view and handles loading, error, and not-found states.
- `src/api/news.ts` fetches and validates news items.
- `src/components/NewsFeed.tsx` renders news stories and their source links.
- `vite.config.ts` loads the root env file and configures the development proxy.

## News API

`fetchNews()` requests `/api/news` and validates the response with the shared news-item schema.
Other unsuccessful responses throw an error containing the HTTP status.

## UI states

The app displays loading feedback while news is being fetched, an accessible error message when a
request fails, and a not-found message for unrecognized URLs. At `/`, it displays the news feed with
links to each article and its Hacker News discussion.

The app uses URL paths without a client-side routing library. The web server serving the frontend
must serve the app entry page for direct navigation and page refreshes.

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
