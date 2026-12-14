# API

The backend exposes a read-only science news feed.

## News

### `GET /api/news`

Returns science-focused Hacker News stories retrieved through the Algolia HN Search API. The backend
searches its configured topics, requests stories only, deduplicates results, and sorts them newest
first. The endpoint does not accept query parameters.

**Successful response**

- Status: `200 OK`
- Content: JSON array of news items matching the shared `newsItemSchema`

Each item contains:

- `id` — Hacker News story ID
- `title` — story title
- `articleUrl` — original article URL
- `discussionUrl` — Hacker News discussion URL
- `publishedAt` — story creation timestamp in ISO 8601 format

Example:

```json
[
  {
    "id": "50625293",
    "title": "Will AI Solve Biology?",
    "articleUrl": "https://example.com/biology",
    "discussionUrl": "https://news.ycombinator.com/item?id=50625293",
    "publishedAt": "2026-11-24T08:20:16Z"
  }
]
```

**Provider failure response**

- Status: `502 Bad Gateway`
- Content:

```json
{ "error": "News provider unavailable" }
```

The backend returns this when an Algolia request fails, times out, or returns data that cannot be
validated and mapped. The endpoint does not substitute demo data.

Hacker News is community-submitted and is not a scientific fact-checking service. Search results may
be noisy or incomplete, and the external API's availability is not guaranteed.

## Configuration and limitations

The server reads `PORT` from the environment and defaults to `3000`. The backend uses
`express.json()` for JSON request bodies. The news API is read-only and has no authentication,
database, or persistence.
