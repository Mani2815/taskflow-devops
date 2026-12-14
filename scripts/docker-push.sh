#!/usr/bin/env bash
set -euo pipefail

DOCKERHUB_USERNAME="${DOCKERHUB_USERNAME:-}"
IMAGE_TAG="${IMAGE_TAG:-v1}"

if [[ -z "$DOCKERHUB_USERNAME" || "$DOCKERHUB_USERNAME" == "DOCKERHUB_USERNAME" ]]; then
  echo "Error: Set DOCKERHUB_USERNAME environment variable before running this script."
  echo "Example: DOCKERHUB_USERNAME=your_username ./scripts/docker-push.sh"
  exit 1
fi

TARGET_IMAGE="${DOCKERHUB_USERNAME}/taskflow:${IMAGE_TAG}"

if ! docker image inspect "${TARGET_IMAGE}" >/dev/null 2>&1; then
  if docker image inspect "taskflow:${IMAGE_TAG}" >/dev/null 2>&1; then
    echo "Tagging local taskflow:${IMAGE_TAG} as ${TARGET_IMAGE}..."
    docker tag "taskflow:${IMAGE_TAG}" "${TARGET_IMAGE}"
  else
    echo "Error: Neither ${TARGET_IMAGE} nor taskflow:${IMAGE_TAG} exists locally. Run ./scripts/docker-build.sh first."
    exit 1
  fi
fi

echo "Ensure you are authenticated with Docker Hub (run 'docker login' if needed)."
echo "Pushing ${TARGET_IMAGE} to Docker Hub..."
docker push "${TARGET_IMAGE}"

echo "Verifying remote manifest..."
docker manifest inspect "${TARGET_IMAGE}" >/dev/null
echo "Successfully pushed and verified ${TARGET_IMAGE}."
