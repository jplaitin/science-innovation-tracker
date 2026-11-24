# API

The backend Express application exposes two implemented API endpoints.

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

### `GET /api/projects/:id`

Returns the project matching the supplied ID.

**Successful response**

- Status: `200 OK`
- Content: A project object matching the shared `projectSchema`.

**Not-found response**

- Status: `404 Not Found`
- Content: JSON error object

```json
{ "error": "Project not found" }
```

The project shape is defined by the shared `projectSchema`. Fields include `id`, `title`, `summary`,
`category`, `status`, `leadOrganization`, `createdAt`, and `updatedAt`.

## Configuration

The server reads `PORT` from the environment and defaults to `3000`. The backend uses
`express.json()` for JSON request bodies.

## Limitations

These endpoints do not support mutation requests, pagination, or filtering. There is no database;
project data is held in memory and resets when the server restarts. The API has no authentication.
