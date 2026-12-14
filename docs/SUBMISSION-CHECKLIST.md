# TaskFlow Submission Evidence Checklist

Capture actual screenshots and links during execution. Never fabricate command outputs or screenshots.

---

## Part A: Four Mandatory Examination Submissions

1. **GitHub Repository Link**
   - URL: `https://github.com/YOUR_GITHUB_USERNAME/taskflow-devops`
   - Must contain `main`, merged `feature/task-filter` history, `.github/workflows/ci.yaml`, `Dockerfile`, and `docker-compose.yml`.

2. **GitHub Actions CI Workflow Screenshot / Link**
   - Screenshot of the **Actions** tab showing a green **TaskFlow CI** run on `main` (or PR) executing `npm ci`, `npm run build`, and `npm test`.

3. **Docker Hub Image Link**
   - URL: `https://hub.docker.com/r/DOCKERHUB_USERNAME/taskflow`
   - Tag visible: `v1`.

4. **Working Application & Container Deployment Screenshots**
   - Browser screenshot of `http://localhost:3000` showing `App: Online`, `MongoDB: Connected`, version badge, task counts, task filter buttons, and persisted tasks.
   - Terminal screenshot of `docker compose ps` showing `taskflow-app` and `taskflow-mongodb` running and `(healthy)`.

---

## Part B: Complete Supporting Evidence (14-Point Verification)

| # | Evidence Item | How to Capture | Saved Location (Suggested) |
| --- | --- | --- | --- |
| 1 | GitHub repository link | Copy repo URL from GitHub browser bar | Submission form / doc |
| 2 | Git config & remote repository | Terminal screenshot of `git config --list` and `git remote -v` | `screenshots/01-git-remote.png` |
| 3 | Feature branch & commit history | Screenshot of `git log --oneline --graph --decorate` | `screenshots/02-git-history.png` |
| 4 | Successfully merged Pull Request | GitHub PR page showing `Merged` badge for `feature/task-filter` -> `main` | `screenshots/03-merged-pr.png` |
| 5 | Successful GitHub Actions workflow | GitHub Actions summary page with green checkmarks | `screenshots/04-github-actions.png` |
| 6 | Dependency install, build & test stages | Expanded CI job logs (or terminal) showing `npm ci`, `npm run build`, `npm test` | `screenshots/05-ci-build-test.png` |
| 7 | Docker image build and tagging | Terminal output of `docker build`, `docker images`, `docker push` | `screenshots/06-docker-build-push.png` |
| 8 | Docker Hub image link | Docker Hub repository tags page showing `v1` | `screenshots/07-dockerhub-repo.png` |
| 9 | Docker Compose configuration | Output of `docker compose config` / `cat docker-compose.yml` | `screenshots/08-compose-config.png` |
| 10 | Running Node.js and MongoDB containers | Output of `docker compose ps` and `docker compose logs --tail=20` | `screenshots/09-running-containers.png` |
| 11 | Docker network inspection | Output of `docker network inspect taskflow-network` | `screenshots/10-network-inspect.png` |
| 12 | Docker volume inspection | Output of `docker volume inspect mongodb-data` | `screenshots/11-volume-inspect.png` |
| 13 | Working application browser screenshot | Browser at `http://localhost:3000` with created/filtered tasks | `screenshots/12-app-browser.png` |
| 14 | Persistent task data after recreation | Terminal/browser showing tasks still present after `docker compose down` + `docker compose up -d` | `screenshots/13-persistence-verified.png` |
