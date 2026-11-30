# Shared package

The `@science-innovation-tracker/shared` workspace provides Zod schemas and inferred TypeScript
types shared by the frontend and backend.

## Schemas

- `projectSchema` validates project records.
- `newsItemSchema` validates news items with an ID, title, article URL, discussion URL, and
  publication timestamp.

Types `Project` and `NewsItem` are inferred from their schemas. The package exports both schemas and
types through `src/index.ts`.

## Usage

Import schemas and types from `@science-innovation-tracker/shared`. Use the schemas to validate data
at API boundaries.

## Scripts

Run from the repository root:

```text
npm run typecheck --workspace shared
npm run build --workspace shared
```

- `build` compiles `src/**/*.ts` to `shared/dist` and emits declarations.
- `typecheck` checks the shared package without emitting output.

From the shared directory, the same scripts are available as `npm run build` and
`npm run typecheck`.
