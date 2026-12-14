#!/usr/bin/env bash
set -euo pipefail

DOCKERHUB_USERNAME="${DOCKERHUB_USERNAME:-}"
IMAGE_TAG="${IMAGE_TAG:-v1}"

if [[ -z "$DOCKERHUB_USERNAME" || "$DOCKERHUB_USERNAME" == "DOCKERHUB_USERNAME" ]]; then
  echo "Building local image taskflow:${IMAGE_TAG} (set DOCKERHUB_USERNAME to build a Docker Hub tagged image)..."
  docker build -t "taskflow:${IMAGE_TAG}" .
  echo "Built image:"
  docker images "taskflow:${IMAGE_TAG}"
else
  IMAGE_NAME="${DOCKERHUB_USERNAME}/taskflow:${IMAGE_TAG}"
  echo "Building Docker image ${IMAGE_NAME}..."
  docker build -t "${IMAGE_NAME}" .
  echo "Built image:"
  docker images "${IMAGE_NAME}"
fi
