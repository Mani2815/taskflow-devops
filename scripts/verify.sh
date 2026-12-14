#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000}"

echo "1. Checking Docker Compose container status..."
docker compose ps

echo ""
echo "2. Checking /health endpoint..."
curl -fsS "${BASE_URL}/health"
echo ""

echo "3. Checking /ready endpoint (MongoDB connectivity)..."
curl -fsS "${BASE_URL}/ready"
echo ""

echo "4. Checking /version endpoint..."
curl -fsS "${BASE_URL}/version"
echo ""

echo "5. Checking /api/tasks endpoint..."
curl -fsS "${BASE_URL}/api/tasks"
echo ""

echo "6. Inspecting Docker bridge network (taskflow-network)..."
docker network inspect taskflow-network --format '{{.Name}}: {{range .Containers}}{{.Name}} {{end}}'

echo "7. Inspecting Docker named volume (mongodb-data)..."
docker volume inspect mongodb-data --format '{{.Name}} -> {{.Mountpoint}}'

echo ""
echo "All runtime verification checks passed."
