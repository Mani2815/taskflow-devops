#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000}"
MARKER="Persistence Verification $(date +%s)"

echo "Step 1: Creating test task via API..."
CREATE_RESPONSE=$(curl -fsS -X POST "${BASE_URL}/api/tasks" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"${MARKER}\",\"description\":\"Verify data survives container recreation\",\"status\":\"pending\"}")
echo "Created: ${CREATE_RESPONSE}"

echo ""
echo "Step 2: Stopping and removing containers WITHOUT deleting named volumes (docker compose down)..."
docker compose down

echo ""
echo "Step 3: Restarting containers (docker compose up -d)..."
docker compose up -d

echo "Waiting for application readiness..."
for i in $(seq 1 20); do
  if curl -fsS "${BASE_URL}/ready" >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

echo ""
echo "Step 4: Verifying previously created task still exists in MongoDB..."
TASKS_JSON=$(curl -fsS "${BASE_URL}/api/tasks")
echo "${TASKS_JSON}" | grep -q "${MARKER}"

echo "SUCCESS: Task '${MARKER}' persisted across container removal and recreation!"
