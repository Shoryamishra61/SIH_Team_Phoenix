# Multi-stage Docker build for SIH Health Platform
# Optimized for production deployment with security best practices

# Stage 1: Build frontend
FROM node:18-alpine AS frontend-builder

# Set working directory
WORKDIR /app/frontend

# Copy package files
COPY frontend/package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy frontend source
COPY frontend/ .

# Build frontend for production
RUN npm run build

# Stage 2: Build backend
FROM node:18-alpine AS backend-builder

# Set working directory
WORKDIR /app/backend

# Copy package files
COPY backend/package*.json ./

# Install all dependencies (including dev for build)
RUN npm ci && npm cache clean --force

# Copy backend source
COPY backend/ .

# Run any build steps if needed
# RUN npm run build

# Stage 3: Production runtime
FROM node:18-alpine AS production

# Install security updates and required packages
RUN apk update && apk upgrade && \
    apk add --no-cache \
    dumb-init \
    curl \
    ca-certificates && \
    rm -rf /var/cache/apk/*

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# Set working directory
WORKDIR /app

# Copy built frontend from builder stage
COPY --from=frontend-builder --chown=nextjs:nodejs /app/frontend/dist ./frontend/dist
COPY --from=frontend-builder --chown=nextjs:nodejs /app/frontend/package*.json ./frontend/

# Copy backend from builder stage
COPY --from=backend-builder --chown=nextjs:nodejs /app/backend ./backend

# Install only production dependencies for backend
WORKDIR /app/backend
RUN npm ci --only=production && npm cache clean --force

# Create necessary directories
RUN mkdir -p /app/logs /app/uploads /app/temp && \
    chown -R nextjs:nodejs /app

# Copy configuration files
COPY --chown=nextjs:nodejs docker/ ./docker/
COPY --chown=nextjs:nodejs monitoring/ ./monitoring/

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000
ENV FRONTEND_PORT=3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:3000/api/health || exit 1

# Switch to non-root user
USER nextjs

# Expose ports
EXPOSE 3000 3001

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["npm", "start"]

# Metadata
LABEL maintainer="SIH Team Phoenix"
LABEL version="1.0.0"
LABEL description="SIH Health Platform - Comprehensive Healthcare Management System"
LABEL org.opencontainers.image.source="https://github.com/sih-team-phoenix/health-platform"
LABEL org.opencontainers.image.documentation="https://github.com/sih-team-phoenix/health-platform/blob/main/README.md"
LABEL org.opencontainers.image.licenses="MIT"