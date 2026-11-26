# ==============================================================================
# Dockerfile (Frontend Directory Context) - Tarot Talk React 19 SPA
# Multi-Stage Build: Node.js 20 Build Stage -> Nginx Alpine Production Stage
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Build React 19 SPA
# ------------------------------------------------------------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package manifests for efficient layer caching
COPY package.json package-lock.json ./

# Deterministic package installation
RUN npm ci --prefer-offline --no-audit || npm install --no-audit

# Copy frontend source code
COPY . .

# Enable Cosmos 3D UI by default in production Docker builds
ARG VITE_COSMOS_UI=1
ENV VITE_COSMOS_UI=${VITE_COSMOS_UI}

# Build optimized production bundle
RUN npm run build

# ------------------------------------------------------------------------------
# Stage 2: Production Web Server with Nginx Alpine
# ------------------------------------------------------------------------------
FROM nginx:1.27-alpine

LABEL maintainer="Tarot Talk Team"
LABEL description="Tarot Talk Frontend - React 19 SPA & Nginx Reverse Proxy"

# Clean default Nginx web root
RUN rm -rf /usr/share/nginx/html/*

# Copy compiled SPA dist from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration and security headers snippet
RUN mkdir -p /etc/nginx/snippets
COPY security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose web port
EXPOSE 80

# Healthcheck for Nginx web server
HEALTHCHECK --interval=20s --timeout=5s --start-period=5s --retries=3 \
    CMD wget -q --spider http://127.0.0.1:80/ || exit 1

# Start Nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
