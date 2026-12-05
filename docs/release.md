# Release and maintenance

## Branch workflow

- `main` is the production-ready branch.
- `develop` is the integration branch.
- Bring feature work into `develop`, then promote `develop` to `main` through a pull request.
- Before opening or approving a promotion PR, run `npm run verify` from the repository root and run
  the Playwright smoke test: `npm run test:e2e --workspace @science-innovation-tracker/frontend`.

Use a **merge commit** for recurring `develop` → `main` promotions. This preserves the integration
branch's ancestry and makes later promotions easier to reason about. Confirm that GitHub allows
merge commits for the repository.

## Pull request checks and branch rules

The GitHub Actions workflows are configured as follows:

- CI runs for pull requests targeting `develop` or `main`. Its verification job runs `npm ci`,
  `npm run verify`, and the Playwright browser smoke test.
- CI also triggers on pushes to `develop` and `main`. The verification job is skipped for pushes to
  `develop` and runs for pushes to `main`.
- Dependency Review runs for pull requests targeting `develop` or `main`. It fails on dependency
  vulnerabilities rated high severity or above.
- Dependency Review can also be started manually from GitHub Actions with base and head branches.

For pull requests into `main`, require these PR checks:

- `CI / verify (pull_request)`
- `Dependency Review / Dependency Review (pull_request)`

Protect `main` by requiring pull requests and the required checks above. The intended `develop`
rules should prevent branch deletion while allowing ordinary pushes. Configure and review these
rules in GitHub repository settings; they are not defined by the workflow files. If checks or pushes
behave differently from this guidance, verify the active rulesets and required-check names in
GitHub.

A skipped CI check for a push to `develop` is not a substitute for the PR check. Do not require
`CI / verify (push)` as a PR check.

## Configuration and secrets

For local development, create the root `.env` from `.env.example`. The root `.env` is ignored by
Git; keep real local values out of commits.

- `PORT` is the backend listen port. Production hosts typically provide it.
- `API_PROXY_TARGET` configures Vite's local development proxy. It is not a production backend
  setting.
- In production, configure the hosting environment to route frontend `/api` requests to the backend.
  The repository does not prescribe a hosting provider or deployment topology.

Frontend environment variables are included in the client build and are public. Never put secrets in
frontend variables, source files, `.env.example`, or committed workflow configuration. Provide
production values through the hosting environment or a secret store.

## Ongoing maintenance

Review dependency changes through the Dependency Review PR check. The repository workflows do not
define scheduled dependency update PRs; consider enabling Dependabot or another update process in
GitHub settings, then review and test its proposed changes before merging.

Secret scanning is not configured in the workflow files. Check the repository's GitHub security
settings to determine whether secret scanning and push protection are available and enabled. Do not
treat workflow configuration alone as evidence that repository-level security features are active.
