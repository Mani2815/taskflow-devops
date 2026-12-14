# Question 3 Implementation Guide (MCA523-5 DevOps End Trimester Examination)

This guide organizes all **9 examination activities** for **TaskFlow** in exact execution order.

---

## Activity 1: Git and GitHub – Local Repository Configuration

### Aim
Initialize a local Git repository for TaskFlow, configure author metadata, commit the initial application (without task filtering), rename the branch to `main`, and push to GitHub.

### Required Files
- `.gitignore`
- All initial TaskFlow application files in `taskflow-devops/`

### Implementation Steps
1. Configure Git username and email without hardcoding credentials in files.
2. Initialize Git in `taskflow-devops/`.
3. Verify `.gitignore` excludes `node_modules/`, `.env`, logs, `dist/`, and `coverage/`.
4. Stage and commit the initial application.
5. Rename branch to `main`, connect the GitHub remote, and push.

### Commands in Execution Order
```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
cd taskflow-devops
git init
git add .
git commit -m "Initial TaskFlow application without task filtering"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/taskflow-devops.git
git push -u origin main
git remote -v
git log --oneline
```

### Expected Results
- Clean initial commit on `main`.
- Remote `origin` points to GitHub and `main` is pushed.

### Verification
- `git status` shows a clean working tree on `main`.
- GitHub repository displays all committed files.

### Required Submission Evidence
- Screenshot of `git config --list`, `git remote -v`, and `git log --oneline`.
- **Mandatory Exam Submission #1**: GitHub repository URL.

---

## Activity 2: Feature Branch and Pull Request (`feature/task-filter`)

### Aim
Demonstrate Git branching, implement task status filtering (`All`, `Pending`, `Completed`), push the feature branch, open and merge a Pull Request into `main`, and sync local `main`.

### Required Files
- `controllers/taskController.js`
- `public/index.html`
- `public/styles.css`
- `public/script.js`
- `tests/app.test.js`
- `scripts/apply-task-filter.sh`

### Implementation Steps
1. Create and switch to `feature/task-filter` from `main`.
2. Implement task filtering using `bash scripts/apply-task-filter.sh` (or edit the files manually per [FEATURE-BRANCH.md](FEATURE-BRANCH.md)).
3. Run `npm run build` and `npm test` locally.
4. Commit and push `feature/task-filter`.
5. Open a Pull Request on GitHub targeting `main`, review the diff, merge the PR, and pull `main` locally.

### Commands in Execution Order
```bash
git checkout -b feature/task-filter
bash scripts/apply-task-filter.sh
npm run build
npm test
git add .
git commit -m "feat: add task status filtering (all, pending, completed)"
git push -u origin feature/task-filter
# Merge PR on GitHub UI, then:
git checkout main
git pull origin main
git log --oneline --graph --decorate -n 5
```

### Expected Results
- Actual code changes committed on `feature/task-filter`.
- Pull Request passes CI and merges cleanly into `main`.

### Verification
- `git log --oneline --graph` shows the merge commit on `main`.
- Running `npm test` on `main` passes all tests including task filtering.

### Required Submission Evidence
- Screenshot of `feature/task-filter` commit history and merged Pull Request page on GitHub.

---

## Activity 3: GitHub Actions Workflow

### Aim
Automate build validation and testing on every `push` and every `pull_request` targeting `main`.

### Required Files
- `.github/workflows/ci.yaml`

### Implementation Steps
1. Confirm `.github/workflows/ci.yaml` triggers on `push` and `pull_request` (`branches: [main]`).
2. Configure `ubuntu-latest` runner with `actions/checkout@v4` and `actions/setup-node@v4` (`cache: npm`).
3. Execute `npm ci`, `npm run build`, and `npm test`.

### Commands in Execution Order
```bash
cat .github/workflows/ci.yaml
# Triggered automatically on git push and Pull Request
```

### Expected Results
- GitHub Actions runs automatically on push and PR and completes with green checkmarks.

### Verification
- Open the **Actions** tab in GitHub and inspect job logs.

### Required Submission Evidence
- **Mandatory Exam Submission #2**: Screenshot of passing GitHub Actions workflow run showing `npm ci`, `npm run build`, and `npm test`.

---

## Activity 4: Dependency Installation and Build Validation

### Aim
Ensure reproducible dependency installation, meaningful build validation, and isolated automated tests without requiring a running production MongoDB server.

### Required Files
- `package.json`
- `package-lock.json`
- `scripts/build-check.js`
- `tests/app.test.js`

### Implementation Steps
1. Verify `package.json` defines `start`, `dev`, `test`, and `build` scripts.
2. Verify `package-lock.json` is committed for `npm ci`.
3. Run `npm ci`, `npm run build`, and `npm test`.

### Commands in Execution Order
```bash
npm ci
npm run build
npm test
```

### Expected Results
- `scripts/build-check.js` checks all required files, JSON configs, and JavaScript syntax via `node --check` and creates `dist/build-manifest.json`.
- `npm test` passes all Supertest integration tests using mocked Mongoose model methods.

### Verification
- Both commands exit with status code `0`.

### Required Submission Evidence
- Terminal/CI output screenshot of `npm ci`, `npm run build`, and `npm test`.

---

## Activity 5: Dockerfile – Application Containerization

### Aim
Package TaskFlow into a secure, lightweight multi-architecture container image running as a non-root user.

### Required Files
- `Dockerfile`
- `.dockerignore`

### Implementation Steps
1. Use `node:22-alpine` base image.
2. Copy `package*.json` and run `npm ci --omit=dev`.
3. Copy source files while excluding dev/doc files via `.dockerignore`.
4. Switch to `USER node`, expose `3000`, configure `HEALTHCHECK`, and start with `CMD ["node", "app.js"]`.

### Commands in Execution Order
```bash
cat .dockerignore
cat Dockerfile
```

### Expected Results
- Minimal image size with no `tests/`, `.git/`, `.env`, or `docs/` inside the image.

### Verification
- `docker build -t DOCKERHUB_USERNAME/taskflow:v1 .` succeeds.

### Required Submission Evidence
- `Dockerfile` contents and image build output.

---

## Activity 6: Docker Image Build, Tag and Push

### Aim
Build, inspect, tag, authenticate, push, and verify the TaskFlow image on Docker Hub.

### Required Files
- `Dockerfile`
- `scripts/docker-build.sh`
- `scripts/docker-push.sh`

### Implementation Steps
1. Build image as `DOCKERHUB_USERNAME/taskflow:v1`.
2. Verify image locally and test container startup.
3. Log in to Docker Hub interactively (`docker login`).
4. Push image to Docker Hub, verify manifest, and pull image.

### Commands in Execution Order
```bash
docker build -t DOCKERHUB_USERNAME/taskflow:v1 .
docker images
docker login
docker tag DOCKERHUB_USERNAME/taskflow:v1 DOCKERHUB_USERNAME/taskflow:v1
docker push DOCKERHUB_USERNAME/taskflow:v1
docker manifest inspect DOCKERHUB_USERNAME/taskflow:v1
docker pull DOCKERHUB_USERNAME/taskflow:v1
```

### Expected Results
- Image `DOCKERHUB_USERNAME/taskflow:v1` is publicly inspectable and pullable from Docker Hub.

### Verification
- `docker images` and Docker Hub repository page show tag `v1`.

### Required Submission Evidence
- Screenshot of `docker build` / `docker push`.
- **Mandatory Exam Submission #3**: Docker Hub image link (`https://hub.docker.com/r/DOCKERHUB_USERNAME/taskflow`).

---

## Activity 7: Docker Compose – Node.js and MongoDB

### Aim
Orchestrate `taskflow-app` and `taskflow-mongodb` using Docker Compose V2 with environment-based DB configuration and health-based startup ordering.

### Required Files
- `docker-compose.yml`
- `.env.example`

### Implementation Steps
1. Configure `app` service using `DOCKERHUB_USERNAME/taskflow:v1`, port `3000:3000`, `MONGODB_URI=mongodb://mongodb:27017/taskflow`, healthcheck, and `depends_on: mongodb: condition: service_healthy`.
2. Configure `mongodb` service using `mongo:7.0`, internal port `27017` (via `expose`), healthcheck, and `mongodb-data:/data/db`.

### Commands in Execution Order
```bash
export DOCKERHUB_USERNAME=your_dockerhub_username
docker compose config
docker compose pull
docker compose up -d
docker compose ps
```

### Expected Results
- Both `taskflow-app` and `taskflow-mongodb` start and report `(healthy)`.

### Verification
- `docker compose ps` shows both containers running and healthy.

### Required Submission Evidence
- Screenshot of `docker-compose.yml` and `docker compose ps`.

---

## Activity 8: Docker Networking and Persistent Storage

### Aim
Demonstrate inter-container DNS communication over `taskflow-network` and data persistence across container removal via `mongodb-data`.

### Required Files
- `docker-compose.yml`
- `scripts/persistence-test.sh`

### Implementation Steps
1. Inspect `taskflow-network` and verify both containers are connected.
2. Create a task via the app or API.
3. Run `docker compose down` (preserves volumes — do NOT use `-v`).
4. Run `docker compose up -d` and confirm the task still exists.

### Commands in Execution Order
```bash
docker network ls
docker network inspect taskflow-network
docker volume ls
docker volume inspect mongodb-data
bash scripts/persistence-test.sh
```

### Expected Results
- `taskflow-app` resolves `mongodb` via Docker DNS.
- Created tasks survive `docker compose down` followed by `docker compose up -d`.

### Verification
- `GET /api/tasks` returns tasks created before `docker compose down`.

### Required Submission Evidence
- Screenshots of `docker network inspect taskflow-network`, `docker volume inspect mongodb-data`, and persistent task retrieval after recreation.

---

## Activity 9: Deployment and Verification

### Aim
Validate the complete live deployment end-to-end via endpoints, logs, UI interactions, and persistence checks.

### Required Files
- `scripts/verify.sh`
- `docker-compose.yml`

### Implementation Steps
1. Verify container health and logs (`app` and `mongodb`).
2. Test `/health`, `/ready`, `/version`, and `/api/tasks`.
3. Open `http://localhost:3000`, confirm status pills show `App: Online` and `MongoDB: Connected`, and perform CRUD + filter operations.

### Commands in Execution Order
```bash
docker compose ps
docker compose logs --tail=30 app
docker compose logs --tail=30 mongodb
bash scripts/verify.sh
```

### Expected Results
- All endpoints return expected HTTP `200` JSON responses.
- Browser UI shows all tasks, counts, filter buttons, and connected status.

### Verification
- Create, edit, toggle, filter, and delete tasks at `http://localhost:3000`.

### Required Submission Evidence
- **Mandatory Exam Submission #4**: Screenshots of running containers (`docker compose ps`), TaskFlow UI at `http://localhost:3000`, and persistent data after restart.
