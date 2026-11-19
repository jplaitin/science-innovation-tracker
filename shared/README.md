# Shared package

The `@science-innovation-tracker/shared` workspace provides Zod schemas and TypeScript types used by
both applications.

## Schemas and types

`src/schemas/project.ts` exports:

- `projectCategorySchema` — one of `climate`, `energy`, `health`, `space`, `materials`, or `other`
- `projectStatusSchema` — one of `proposed`, `active`, or `completed`
- `projectSchema` — validates project IDs, titles, summaries, categories, statuses, organizations,
  and ISO creation/update timestamps
- `Project` — the inferred TypeScript type for a validated project

The package root exports all three schemas and the `Project` type through `src/index.ts`.

## Package exports

The package is an ES module. Its manifest defines:

- `main`: `./dist/index.js`
- `types`: `./dist/index.d.ts`
- Package export `.` for the built JavaScript and declaration files

Run the package build before applications consume a fresh `dist` output.

## Frontend and backend usage

The frontend imports `projectSchema` to validate the project array returned by `fetchProjects()`. It
also imports `Project` as a type for React state.

The backend imports `Project` as a type for the in-memory repository array.

Both workspaces depend on `@science-innovation-tracker/shared` in their package manifests and import
the package through its package export.

## Package scripts

Run these commands from the repository root:

```text
npm run build --workspace shared
npm run typecheck --workspace shared
```

- `build` compiles `src/**/*.ts` to `shared/dist` and emits declarations.
- `typecheck` checks the shared package without emitting output.

From the shared directory, the same scripts are available as `npm run build` and
`npm run typecheck`.
