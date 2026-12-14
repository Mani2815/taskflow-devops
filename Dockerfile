# Lightweight Node.js LTS Alpine base image (supports linux/amd64 and linux/arm64)
FROM node:22-alpine

# Create and set application working directory
WORKDIR /usr/src/app

# Copy dependency manifests first to leverage Docker layer caching
COPY package.json package-lock.json ./

# Install production dependencies only
RUN npm ci --omit=dev && npm cache clean --force

# Copy application source files
COPY . .

# Ensure non-root user owns the application directory
RUN chown -R node:node /usr/src/app

# Run as built-in non-root user
USER node

# Expose application port
EXPOSE 3000

# Bind to all interfaces inside container
ENV HOST=0.0.0.0
ENV PORT=3000
ENV NODE_ENV=production

# Container health check against /health endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Application startup command
CMD ["node", "app.js"]
