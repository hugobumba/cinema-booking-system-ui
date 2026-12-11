# syntax=docker/dockerfile:1

# ---------- Build (arquitetura do runner; o bundle JS é portável) ----------
FROM --platform=$BUILDPLATFORM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

COPY . .
# "/" => a UI chama /api/... no mesmo domínio (reverse proxy). A mesma imagem serve qualquer ambiente.
ARG VITE_API_URL=/
ARG VITE_RESERVATION_EXPIRATION_MINUTES=10
ENV VITE_API_URL=$VITE_API_URL \
    VITE_RESERVATION_EXPIRATION_MINUTES=$VITE_RESERVATION_EXPIRATION_MINUTES
RUN npm run build

# ---------- Runtime: nginx sem root, porta 8080 ----------
FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1
