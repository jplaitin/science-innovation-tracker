# Science & Innovation Tracker

Science & Innovation Tracker is a planned full-stack web application for exploring interesting scientific news and innovation projects. It aims to make developments in science easier to browse and understand, while providing a practical way to explore the projects, organizations, and funding behind them.

This is also a portfolio project: its goal is to demonstrate thoughtful software design, maintainable TypeScript, testing, and clear documentation—not just to collect features.

## Why this project?

Scientific discoveries and innovations are exciting, but information about them can be spread across many sources. This project will provide a focused place to browse and explore that information.

Building it is also an opportunity to apply and demonstrate full-stack development skills, including API design, data validation, automated testing, and a clear separation between frontend, backend, and shared code.

## Planned features

The initial version is planned to include:

- A dashboard of science and innovation projects or stories.
- Search and filtering by category and status.
- Useful details such as summaries, organizations, and dates.
- A REST API for listing and managing projects.
- Input validation and consistent API error handling.
- Loading, empty, and error states in the user interface.

The first version is intended to use a small sample dataset held in memory. Data will reset when the backend restarts; persistent storage may be considered later.

## Technology

The planned stack is:

- Node.js 24 LTS and TypeScript
- React and Vite for the frontend
- Express for the backend
- Zod for shared schemas and validation
- npm workspaces for the monorepo
- Vitest and Testing Library for automated tests

## Project structure

- `frontend/` — user interface and frontend-specific documentation
- `backend/` — REST API and backend-specific documentation
- `shared/` — schemas and types used by both applications
- `docs/` — architecture and API documentation

For more detail, see the [frontend README](./frontend/README.md) and [backend README](./backend/README.md).

## Getting started

You will need Node.js 24 LTS and npm.

This repository is currently an early scaffold and is not runnable yet. The npm workspace configuration, dependencies, and development scripts still need to be added. Once those are in place, this section will include verified instructions for installing dependencies, starting the application, and running its tests.

## Project status

**Early development.** Features and setup instructions may change as the project takes shape.