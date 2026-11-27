# Science & Innovation Tracker

Science & Innovation Tracker is a read-only feed for discovering published stories about science
and innovation. Stories are retrieved from Hacker News submissions through Algolia's HN Search
API. The feed links to the original article and the Hacker News discussion.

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

Use Node.js 24. Install dependencies from the repository root:

```powershell
npm install
```

In separate terminals, start the backend and frontend:

```powershell
npm run dev --workspace backend
```

```powershell
npm run dev --workspace frontend
```

The frontend development server proxies `/api` requests to the backend on port `3000`.
