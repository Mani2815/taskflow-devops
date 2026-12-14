# TaskFlow Exam Cheatsheet (MCA523-5 Question 3)

Essential commands in exact execution order. Replace placeholders (`YOUR_GITHUB_USERNAME`, `DOCKERHUB_USERNAME`) with your actual usernames.

## 1. Local Git & GitHub Setup
```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
cd taskflow-devops
git init
git add .
git commit -m "Initial TaskFlow application"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/taskflow-devops.git
git push -u origin main
git remote -v && git log --oneline
```

## 2. Feature Branch & Pull Request
```bash
git checkout -b feature/task-filter
bash scripts/apply-task-filter.sh
npm install
npm run build
npm test
git add .
git commit -m "feat: add task status filtering"
git push -u origin feature/task-filter
# -> Open & merge PR on GitHub (feature/task-filter -> main), then:
git checkout main
git pull origin main
```

## 3. Build Validation & Automated Tests
```bash
npm ci
npm run build
npm test
```

## 4. Docker Build, Tag & Push
```bash
docker build -t DOCKERHUB_USERNAME/taskflow:v1 .
docker images
docker login
docker tag DOCKERHUB_USERNAME/taskflow:v1 DOCKERHUB_USERNAME/taskflow:v1
docker push DOCKERHUB_USERNAME/taskflow:v1
docker manifest inspect DOCKERHUB_USERNAME/taskflow:v1
docker pull DOCKERHUB_USERNAME/taskflow:v1
```

## 5. Docker Compose Deployment
```bash
export DOCKERHUB_USERNAME=your_dockerhub_username
docker compose config
docker compose pull
docker compose up -d
docker compose ps
```

## 6. Networking, Logs & Endpoint Verification
```bash
docker compose logs --tail=30 app
docker compose logs --tail=30 mongodb
docker network inspect taskflow-network
docker volume inspect mongodb-data
curl -i http://localhost:3000/health
curl -i http://localhost:3000/ready
curl -i http://localhost:3000/version
curl -i http://localhost:3000/api/tasks
```

## 7. Persistence Test (`down` preserves data; NEVER use `down -v` during test)
```bash
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":"Exam Persistence Check"}'
docker compose down
docker compose up -d
curl http://localhost:3000/api/tasks
```
