# Science & Innovation Tracker
## Full-Stack TypeScript Portfolio Project Plan

## 1. Project Goal

Build a polished, maintainable full-stack application that demonstrates professional software engineering practices—not just a collection of features.

The project should showcase:

- TypeScript across the frontend, backend, and shared contracts
- Clear separation of responsibilities and a sensible monorepo structure
- Input validation, consistent error handling, and secure defaults
- Meaningful automated tests
- Formatting, linting, type-checking, and reproducible builds
- A documented Git workflow using pull requests
- GitHub Actions checks that run on pushes and pull requests
- Release and deployment readiness, without requiring production-scale infrastructure

The application may use a small dataset and limited functionality. Keep the scope achievable and make quality, clarity, and verification the main goals.

## 2. Product Overview

**Working title:** Science & Innovation Tracker

**Purpose:** Let users explore and manage research projects, scientific breakthroughs, and related funding information.

**Primary users:** Recruiters, engineering leads, and developers reviewing the repository as a portfolio project.

**Initial scope:** A dashboard for viewing, searching, filtering, and managing a small collection of innovation projects. Start with a clearly documented in-memory data store. Data will reset when the backend restarts; persistent storage can be added later if time allows.

## 3. Technology Choices

Use stable, mutually compatible releases and commit the package-manager lockfile.

- **Runtime:** Node.js 24 LTS
- **Language:** TypeScript with strict compiler options
- **Package manager:** npm workspaces
- **Frontend:** React, Vite, and TypeScript
- **Backend:** Express and TypeScript
- **Validation:** Zod
- **API tests:** Vitest and Supertest
- **Frontend tests:** Vitest and React Testing Library
- **Linting:** ESLint with TypeScript and React rules
- **Formatting:** Prettier
- **CI/CD:** GitHub Actions
- **API documentation:** OpenAPI specification for the public REST API

Use compatible versions and document any deliberate deviations. Do not add a database, authentication system, or extra infrastructure unless it supports a defined project goal.

## 4. Architecture and Data Flow

Use a monorepo with three workspaces:

- `shared`: API contracts, shared enums, and Zod schemas
- `backend`: HTTP API, application logic, and data access
- `frontend`: user interface and API client

The shared package is the source of truth for request and response validation. Infer TypeScript types from Zod schemas instead of maintaining separate, potentially inconsistent interfaces.

Keep responsibilities clear:

- **Routes** map HTTP paths and methods to handlers.
- **Controllers/handlers** translate HTTP requests and responses.
- **Services** implement application and business rules.
- **Repositories** provide access to stored data.
- **Middleware** handles cross-cutting concerns such as validation and errors.
- **Frontend components** render UI; API modules handle network requests.

Avoid putting all application logic in route handlers or React components.

## 5. Initial Features

### Dashboard

- Display a list of innovation projects.
- Show useful project details, such as title, summary, category, status, lead organization, and dates.
- Support searching and filtering by category or status.
- Include loading, empty, and error states.

### Project management

Provide a basic REST API and frontend flows to:

- List projects, with documented filtering and pagination behavior if pagination is implemented.
- Retrieve one project by ID.
- Create a project.
- Update a project.
- Delete a project, with an appropriate confirmation in the UI.

Use consistent response shapes and HTTP status codes. Validate incoming data at the API boundary. Do not trust frontend validation alone.

### Data model

Define a project schema in `shared`, including:

- A stable ID
- A non-empty title
- A summary or description
- A category
- A status
- An organization or project lead
- Creation and update timestamps

Choose a small, well-defined set of category and status values. Validate dates and other constraints explicitly. Document any fields that are optional.

## 6. Repository Structure

Adjust names as implementation details become clear, but preserve the separation of concerns.

```text
science-innovation-tracker/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml
│   │   └── dependency-review.yml
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── ISSUE_TEMPLATE/
├── backend/
│   ├── src/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── repositories/
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── tests/
├── shared/
│   └── src/
│       ├── schemas/
│       ├── types/
│       └── index.ts
├── docs/
│   ├── architecture.md
│   └── api.md
├── .editorconfig
├── .env.example
├── .gitignore
├── .nvmrc
├── eslint.config.js
├── package.json
├── package-lock.json
├── prettier.config.js
├── tsconfig.base.json
└── README.md