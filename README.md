Science & Innovation Tracker is intended to help users discover and read existing, published news
about new science discoveries. It is a read-only news feed, not a tool for creating or publishing
news articles.

## Current implementation

The app is an early scaffold: it has a project list and detail view backed by an in-memory demo
project. That placeholder is not a real news article, and the feed of existing science news has not
yet been implemented.

## Implemented features

- Express endpoints at `GET /api/projects` and `GET /api/projects/:id`
- Shared Zod schema for validating project records
- In-memory repository with one placeholder demo project
- React list and detail views, including loading, error, empty-list, and not-found states
- Backend route tests for listing and fetching projects
- Vite development proxy from `/api` to the backend

## Not yet implemented

- A feed of existing published science-discovery news
- News-source selection or article ingestion
- News-item data and source-link display
