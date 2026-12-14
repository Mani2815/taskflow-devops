# Docker, Docker Hub, Networking, and Persistent Storage Guide

## 1. Build, Tag, and Push Docker Image

Replace `DOCKERHUB_USERNAME` with your Docker Hub account username:

```bash
# Build image
docker build -t DOCKERHUB_USERNAME/taskflow:v1 .

# Verify local image list
docker images

# Optional standalone local run check (app /health will be ok; /ready requires MongoDB)
docker run -d --name taskflow-test -p 3000:3000 DOCKERHUB_USERNAME/taskflow:v1
curl -i http://localhost:3000/health
docker rm -f taskflow-test

# Authenticate with Docker Hub (interactive, never hardcode passwords/tokens)
docker login

# Tag and push
docker tag DOCKERHUB_USERNAME/taskflow:v1 DOCKERHUB_USERNAME/taskflow:v1
docker push DOCKERHUB_USERNAME/taskflow:v1

# Verify remote manifest and test pulling
docker manifest inspect DOCKERHUB_USERNAME/taskflow:v1
docker pull DOCKERHUB_USERNAME/taskflow:v1
```

---

## 2. Docker Compose Deployment (`docker-compose.yml`)

Services configured:
- **`app`** (`taskflow-app`): Uses `DOCKERHUB_USERNAME/taskflow:v1`, maps `3000:3000`, connects to `mongodb://mongodb:27017/taskflow`, waits for `mongodb` healthcheck, and defines its own `/health` check.
- **`mongodb`** (`taskflow-mongodb`): Uses pinned `mongo:7.0`, exposes internal port `27017` only on `taskflow-network`, initializes `taskflow`, runs `mongosh` ping healthcheck, and mounts `mongodb-data:/data/db`.

```bash
export DOCKERHUB_USERNAME=your_dockerhub_username
docker compose config
docker compose pull
docker compose up -d
docker compose ps
```

---

## 3. Custom Bridge Networking (`taskflow-network`)

Both containers join the custom bridge network `taskflow-network`, enabling embedded Docker DNS service discovery where `taskflow-app` resolves `mongodb` to `taskflow-mongodb`:

```bash
# List Docker networks
docker network ls

# Inspect network and attached containers
docker network inspect taskflow-network

# Verify DNS & connectivity from app container
docker compose exec app node -e "fetch('http://127.0.0.1:3000/ready').then(r=>r.text()).then(console.log)"
```

---

## 4. Persistent Storage (`mongodb-data`)

The named volume `mongodb-data` is mounted at `/data/db` inside `taskflow-mongodb`.

```bash
# 1. Create a task through the API or browser UI
curl -s -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Persistent Volume Task","description":"Created before docker compose down"}'

# 2. Stop and remove containers WITHOUT deleting volumes
docker compose down

# 3. Inspect volume (still intact)
docker volume ls
docker volume inspect mongodb-data

# 4. Recreate containers and confirm task still exists
docker compose up -d
curl -s http://localhost:3000/api/tasks
```

### Important Warning: `docker compose down` vs `docker compose down -v`

- **`docker compose down`**: Stops and removes containers and the Compose network, while **keeping** named volumes (`mongodb-data`) and all MongoDB task records intact.
- **`docker compose down -v`**: Stops and removes containers, networks, **AND deletes Compose-managed named volumes (`mongodb-data`)**, permanently erasing all stored task data. Only use `-v` when you intentionally want a clean reset.
