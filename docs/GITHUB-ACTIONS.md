# GitHub Actions CI Workflow Guide

## Workflow File
Located at [`.github/workflows/ci.yaml`](../.github/workflows/ci.yaml).

## Triggers
- **`push`**: Runs automatically whenever commits are pushed to any branch (including `main` and `feature/task-filter`).
- **`pull_request` (`branches: [main]`)**: Runs automatically whenever a Pull Request targeting `main` is opened or updated.

## Pipeline Stages (`ubuntu-latest`)

1. **Checkout (`actions/checkout@v4`)**: Clones the repository commit/PR merge ref.
2. **Node.js Setup (`actions/setup-node@v4`)**: Installs Node.js `22` and enables npm cache (`cache: "npm"`) keyed to `package-lock.json`.
3. **Dependency Installation (`npm ci`)**: Performs a clean, reproducible install directly from `package-lock.json`.
4. **Build Validation (`npm run build`)**: Executes `node scripts/build-check.js` to validate required files, package manifests, and JavaScript syntax across all `.js` files via `node --check`, and writes `dist/build-manifest.json`.
5. **Automated Testing (`npm test`)**: Executes `node --test tests/*.test.js` using Supertest and mocked Mongoose methods (`node:test` `mock.method`), requiring no external MongoDB server.

## Verification on GitHub

1. Push code or open a Pull Request to `main`.
2. Open the **Actions** tab in your GitHub repository.
3. Click the latest **TaskFlow CI** workflow run.
4. Expand **Install, Build Validation, and Tests** to verify each step exited cleanly (`0`).
