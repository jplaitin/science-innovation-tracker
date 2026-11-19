# API

The backend Express application exposes one implemented API endpoint.

## Projects

### `GET /api/projects`

Returns the in-memory project array.

**Successful response**

- Status: `200 OK`
- Content: JSON array of project objects

Example shape:

```json
[
  {
    "id": "demo-low-carbon-cement",
    "title": "Demo: Low-carbon cement research",
    "summary": "Placeholder demo record. Replace with a verified, cited science story.",
    "category": "materials",
    "status": "proposed",
    "leadOrganization": "Example research organization",
    "createdAt": "2026-11-18T00:00:00.000Z",
    "updatedAt": "2026-11-18T00:00:00.000Z"
  }
]
```

The project shape is defined by the shared `projectSchema`. Fields include `id`, `title`, `summary`,
`category`, `status`, `leadOrganization`, `createdAt`, and `updatedAt`.

## Configuration

The server reads `PORT` from the environment and defaults to `3000`. The backend uses
`express.json()` for JSON request bodies.

## Limitations

The endpoint does not accept query parameters or mutation requests and does not use pagination or
filtering. There is no database; project data is held in memory and resets when the server restarts.
There are no custom error response formatters or API authentication requirements.
