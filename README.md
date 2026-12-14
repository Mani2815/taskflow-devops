# TaskFlow – Node.js and MongoDB DevOps Application

TaskFlow is a lightweight, production-ready Task Management web application built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, and vanilla **HTML/CSS/JavaScript**. It demonstrates a complete end-to-end DevOps workflow covering Git, GitHub branching and Pull Requests, GitHub Actions CI, Docker containerization, Docker Hub publishing, Docker Compose orchestration, custom bridge networking, and persistent named volumes.

---

## Application Features

- Responsive dashboard with real-time system status indicators (Application health, MongoDB readiness, and app version).
- Create, view, edit, toggle (`pending` / `completed`), and delete tasks.
- Live summary counters for Total, Pending, and Completed tasks.
- Task status filtering (`All`, `Pending`, `Completed`) implemented via the `feature/task-filter` branch workflow.
- Graceful MongoDB connection retry logic and clear loading/error states.
- RESTful API with input validation, proper HTTP status codes, and centralized error handling.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Backend | Node.js (v22 LTS), Express.js |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Database | MongoDB 7.0, Mongoose ODM |
| Testing | Node.js built-in test runner (`node --test`) + Supertest |
| Version Control | Git, GitHub |
| CI Pipeline | GitHub Actions |
| Containerization | Docker (`node:22-alpine`) |
| Registry | Docker Hub |
| Orchestration | Docker Compose V2 |

---

## Architecture Diagram

```mermaid
flowchart LR
    User["Browser / Client\n(http://localhost:3000)"] -->|"HTTP :3000"| App["taskflow-app\n(Node.js + Express)\n0.0.0.0:3000"]
    subgraph Network["taskflow-network (Docker Bridge)"]
        App -->|"mongodb://mongodb:27017/taskflow"| DB["taskflow-mongodb\n(mongo:7.0 :27017)"]
    end
    DB -->|"/data/db"| Vol[("mongodb-data\n(Named Volume)")]

    Dev["Developer"] -->|"git push / PR"| GH["GitHub Repository"]
    GH -->|"Trigger CI"| GHA["GitHub Actions\n(npm ci, build, test)"]
    Dev -->|"docker push"| DH["Docker Hub\n(DOCKERHUB_USERNAME/taskflow:v1)"]
    DH -->|"docker compose pull"| App
```

---

## Prerequisites

- **Node.js** `>= 20.0.0` (Node 22 LTS recommended) and **npm**
- **Git** and a **GitHub** account
- **Docker Desktop** (macOS / Windows) or Docker Engine + **Docker Compose V2** (`docker compose`)
- A **Docker Hub** account

---

## Local Application Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a local environment file from the template:
   ```bash
   cp .env.example .env
   ```
3. Ensure a local MongoDB instance is running on `127.0.0.1:27017` (or set `MONGODB_URI` in `.env`).
4. Run build validation and tests:
   ```bash
   npm run build
   npm test
   ```
5. Start the application:
   ```bash
   npm start
   # or with file-watch reload:
   npm run dev
   ```
6. Open `http://localhost:3000` in your browser.

---

## Git and GitHub Setup

```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"

git init
git status
git add .
git commit -m "Initial TaskFlow Node.js and MongoDB DevOps application"
git branch -M main

git remote add origin https://github.com/YOUR_GITHUB_USERNAME/taskflow-devops.git
git push -u origin main

git remote -v
git log --oneline
```

See [GIT-WORKFLOW.md](docs/GIT-WORKFLOW.md) for complete step-by-step instructions.

---

## Feature Branch and Pull Request Workflow

The initial `main` branch intentionally ships without task filtering so you can demonstrate a real feature branch and Pull Request workflow:

```bash
git checkout -b feature/task-filter
bash scripts/apply-task-filter.sh
npm run build
npm test
git add .
git commit -m "feat: add task status filtering (all, pending, completed)"
git push -u origin feature/task-filter
```

Then open a Pull Request from `feature/task-filter` -> `main` on GitHub, verify CI passes, review and merge the PR, and update local `main`:

```bash
git checkout main
git pull origin main
```

See [FEATURE-BRANCH.md](docs/FEATURE-BRANCH.md) for both the automated script and manual code walkthrough.

---

## GitHub Actions Configuration

The CI pipeline in [.github/workflows/ci.yaml](.github/workflows/ci.yaml) runs automatically on every `push` and on every `pull_request` targeting `main` using `ubuntu-latest`:

1. Checks out source code (`actions/checkout@v4`).
2. Sets up Node.js 22 with npm dependency caching (`actions/setup-node@v4`).
3. Runs `npm ci` for deterministic dependency installation.
4. Runs `npm run build` (`scripts/build-check.js`) to validate all files, JSON manifests, and JavaScript syntax.
5. Runs `npm test` (`node --test tests/*.test.js`) with mocked Mongoose operations so CI requires no external MongoDB server.

---

## Automated Testing

Run the full test suite:

```bash
npm test
```

Covered scenarios in [tests/app.test.js](tests/app.test.js):
- `GET /` HTML dashboard response
- `GET /health`, `GET /ready`, `GET /version`
- `POST /api/tasks` creation and input validation (`400` on missing/invalid fields)
- `GET /api/tasks` retrieval and summary counts
- `PUT /api/tasks/:id` update, invalid ObjectId (`400`), and missing ID (`404`)
- `DELETE /api/tasks/:id` deletion, invalid ObjectId (`400`), and missing ID (`404`)
- Malformed JSON (`400`), unknown API routes (`404`), and simulated database errors (`500`)
- Task status filtering (`?status=all|pending|completed` and invalid status `400`) after merging `feature/task-filter`

---

## Docker Image Building

```bash
docker build -t DOCKERHUB_USERNAME/taskflow:v1 .
docker images
```

To test the container locally (optional standalone check):

```bash
docker run --rm -p 3000:3000 --name taskflow-local DOCKERHUB_USERNAME/taskflow:v1
```

---

## Docker Hub Publishing

```bash
docker login
docker tag DOCKERHUB_USERNAME/taskflow:v1 DOCKERHUB_USERNAME/taskflow:v1
docker push DOCKERHUB_USERNAME/taskflow:v1
docker manifest inspect DOCKERHUB_USERNAME/taskflow:v1
docker pull DOCKERHUB_USERNAME/taskflow:v1
```

Never hardcode Docker Hub passwords or access tokens in files or scripts.

---

## Docker Compose Deployment

Set your Docker Hub username in `.env` (or export `DOCKERHUB_USERNAME`):

```bash
export DOCKERHUB_USERNAME=your_dockerhub_username
docker compose config
docker compose pull
docker compose up -d
```

For optional local development builds without pulling from Docker Hub:

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
```

---

## Networking Configuration

`docker-compose.yml` defines a custom bridge network named `taskflow-network`:
- Both `taskflow-app` and `taskflow-mongodb` attach to `taskflow-network`.
- The app connects to MongoDB using the service DNS hostname `mongodb` (`mongodb://mongodb:27017/taskflow`), never `localhost`.
- MongoDB port `27017` uses `expose` rather than `ports` so it is reachable only inside the Docker network.

```bash
docker network ls
docker network inspect taskflow-network
```

---

## Persistent Storage Demonstration

`docker-compose.yml` mounts a named volume `mongodb-data` to `/data/db` inside `taskflow-mongodb`.

```bash
# 1. Start stack and create a task via API or UI
docker compose up -d
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Persistence Check","description":"Survives container removal"}'

# 2. Stop and remove containers WITHOUT deleting volumes
docker compose down

# 3. Restart stack and verify task still exists
docker compose up -d
curl http://localhost:3000/api/tasks
docker volume inspect mongodb-data
```

Or run the automated helper:

```bash
bash scripts/persistence-test.sh
```

> **Warning (`down` vs `down -v`):**
> `docker compose down` stops and removes containers and networks while **preserving** named volumes (`mongodb-data`).
> `docker compose down -v` **deletes** Compose-managed named volumes and permanently destroys all stored MongoDB task data.

---

## Verification Commands

```bash
docker compose config
docker compose ps
docker compose logs app
docker compose logs mongodb
curl -i http://localhost:3000/health
curl -i http://localhost:3000/ready
curl -i http://localhost:3000/version
curl -i http://localhost:3000/api/tasks
docker network inspect taskflow-network
docker volume inspect mongodb-data
```

Or run:

```bash
bash scripts/verify.sh
```

---

## Troubleshooting

- **Docker daemon not running**: Start Docker Desktop and wait until `docker info` succeeds.
- **`/ready` returns 503**: Check MongoDB logs (`docker compose logs mongodb`) and confirm `MONGODB_URI=mongodb://mongodb:27017/taskflow` is set in `docker-compose.yml`.
- **Image pull denied**: Ensure `DOCKERHUB_USERNAME` matches your actual Docker Hub username and the image `DOCKERHUB_USERNAME/taskflow:v1` has been pushed (`docker login` if private).
- **Port 3000 already in use**: Stop any local Node process listening on port 3000 before running `docker compose up -d`.

---

## Cleanup Commands

Stop containers while keeping database data:

```bash
docker compose down
```

Stop containers **and** delete persistent task data volume (destructive):

```bash
docker compose down -v
```
