# Feature Branch and Pull Request Workflow (`feature/task-filter`)

This guide demonstrates a real feature branch workflow on `feature/task-filter` to add **All / Pending / Completed** task filtering after the initial application is pushed to `main`.

---

## 1. Create and Switch to the Feature Branch

Ensure you are on an up-to-date `main` branch first:

```bash
git checkout main
git checkout -b feature/task-filter
```

---

## 2. Implement Task Filtering on `feature/task-filter`

You can apply the changes either using the provided script or manually.

### Option A: Automated Script

```bash
bash scripts/apply-task-filter.sh
```

### Option B: Manual Implementation Summary

1. **`controllers/taskController.js`**: Update `getAllTasks(req, res, next)` to inspect `req.query.status`, validate it against `['all', 'pending', 'completed']` (returning `400` on invalid values), query `Task.find(statusFilter && statusFilter !== 'all' ? { status: statusFilter } : {})`, and compute summary `counts` from all tasks.
2. **`public/index.html`**: Add `#task-filter-bar` buttons (`All`, `Pending`, `Completed`) with `data-filter="all|pending|completed"`.
3. **`public/styles.css`**: Add `.filter-bar`, `.filter-btn`, and `.filter-btn.active` styles.
4. **`public/script.js`**: Track `state.currentFilter`, pass `?status=` to `/api/tasks`, and wire click handlers on `.filter-btn`.
5. **`tests/app.test.js`**: Add tests for `GET /api/tasks?status=all|pending|completed` and invalid status `400`.

### Validate Locally Before Committing

```bash
npm run build
npm test
```

---

## 3. Stage and Commit Changes

```bash
git status
git diff --stat
git add .
git commit -m "feat: add task status filtering (all, pending, completed)"
```

---

## 4. Push the Feature Branch to GitHub

```bash
git push -u origin feature/task-filter
```

---

## 5. Create a Pull Request Targeting `main`

1. Open your repository on GitHub (`https://github.com/YOUR_GITHUB_USERNAME/taskflow-devops`).
2. Click **Compare & pull request** next to the `feature/task-filter` banner (or go to **Pull requests** -> **New pull request**).
3. Confirm:
   - **base:** `main`
   - **compare:** `feature/task-filter`
4. Enter title: `feat: add task status filtering (all, pending, completed)` and summarize the API + UI + test changes.
5. Click **Create pull request**.

---

## 6. Review Changes and Verify CI

1. Open the **Files changed** tab on the Pull Request to review the diff across controller, UI, CSS, JS, and tests.
2. Wait for the **TaskFlow CI** workflow check to turn green (`npm ci`, `npm run build`, `npm test`).

---

## 7. Merge the Pull Request

1. Click **Merge pull request** -> **Confirm merge** on GitHub.
2. Optionally click **Delete branch** on GitHub after merging.

---

## 8. Synchronize Local `main`

```bash
git checkout main
git pull origin main
git log --oneline --graph --decorate -n 5
npm test
```
