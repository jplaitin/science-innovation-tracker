# Shared package

The `@science-innovation-tracker/shared` workspace provides the Zod schema and inferred TypeScript
type shared by the frontend and backend for news items.

## Schema

- `newsItemSchema` validates news items with an ID, title, article URL, discussion URL, and
  publication timestamp.
- `NewsItem` is inferred from the schema.

The package exports the schema and type through `src/index.ts`. Import them from
`@science-innovation-tracker/shared` to validate data at API boundaries.

## Scripts

Run from the repository root:

```text
npm run typecheck --workspace shared
npm run build --workspace shared
```
