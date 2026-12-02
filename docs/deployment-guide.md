# WS-Portfolio-New — Deployment Guide

## Overview

- Container runtime: Docker on `node:24-alpine`
- Static server: `serve`
- Reverse proxy: Nginx Proxy Manager
- Deployment surface: Portainer
- CI publisher: GitHub Actions

## CI/CD Flow

`.github/workflows/ci.yml` runs on pushes to `main`.

Workflow steps:

1. `actions/checkout@v6`
2. `docker/setup-buildx-action@v4`
3. `docker/login-action@v4`
4. `docker/build-push-action@v7`

Publish target:

- registry: `registry.wsapz.com`
- image: `registry.wsapz.com/ws-portfolio-new:latest`
- GitHub secret: `REGISTRY_PASSWORD`

The workflow does not pass EmailJS, reCAPTCHA, API, or visitor-tracking settings as Docker build args.

## Docker Image Behavior

The `Dockerfile` is multi-stage:

1. install dependencies
2. run `npm run build`
3. copy `dist/` and `server/` (two production dependencies: `serve-handler`, `nodemailer`) into a small runtime image
4. run `docker-entrypoint.sh`, which writes `config.js` and decides the visitor-email mode
5. start `node /app/server/server.mjs` on port 3000 (static site, `/api/visit`, `/healthz`)

Optional SMTP variables for visitor emails are listed in [visitor-notifications.md](./visitor-notifications.md).

## Runtime Environment Injection

Production configuration is injected at container start, not baked into the bundle.

```text
Portainer/container env
  -> docker-entrypoint.sh
  -> /app/dist/config.js
  -> window.__ENV
  -> src/config/env.ts
```

Supported client-safe keys:

- `EMAILJS_SERVICE_ID`
- `EMAILJS_TEMPLATE_ID`
- `EMAILJS_CONTACT_TEMPLATE_ID`
- `EMAILJS_PUBLIC_KEY`
- `RECAPTCHA_SITE_KEY`
- `DEBUG_VISITOR_TRACKING`
- `API_URL`
- `ENABLE_VISITOR_TRACKING`

## Docker Compose Path

Use the repo compose file for local Docker and Portainer deployments:

```bash
docker compose up -d
```

`docker-compose.yml` is image-only and pulls `registry.wsapz.com/ws-portfolio-new:latest`.
Log in to `registry.wsapz.com` on the host before running Compose.

## Portainer Deployment Path

For production, Portainer should pull the registry image rather than rebuilding locally.
Use the repo root [`docker-compose.yml`](../docker-compose.yml) file with `stack.env`.

The compose file is image-only by design:

```yaml
services:
  ws-portfolio:
    image: registry.wsapz.com/ws-portfolio-new:latest
    container_name: ws-portfolio-app
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      EMAILJS_SERVICE_ID: ${EMAILJS_SERVICE_ID}
      EMAILJS_TEMPLATE_ID: ${EMAILJS_TEMPLATE_ID}
      EMAILJS_CONTACT_TEMPLATE_ID: ${EMAILJS_CONTACT_TEMPLATE_ID}
      EMAILJS_PUBLIC_KEY: ${EMAILJS_PUBLIC_KEY}
      RECAPTCHA_SITE_KEY: ${RECAPTCHA_SITE_KEY}
      DEBUG_VISITOR_TRACKING: ${DEBUG_VISITOR_TRACKING:-false}
      API_URL: ${API_URL:-http://localhost:3000}
      ENABLE_VISITOR_TRACKING: ${ENABLE_VISITOR_TRACKING:-false}
```

## Nginx Proxy Manager

- domain: `ws.wsapz.com`
- forward host: `ws-portfolio-app`
- forward port: `3000`
- SSL: Let's Encrypt

Security headers such as Content Security Policy remain proxy-owned. Configure CSP in Nginx Proxy Manager or another upstream proxy layer, not in the SPA HTML template.

## Troubleshooting

| Issue | Resolution |
|-------|------------|
| Container fails to start | `docker logs ws-portfolio-app` |
| Runtime config missing in browser | verify env vars are present in Portainer and inspect `/config.js` |
| Portainer is still running an old image | pull `registry.wsapz.com/ws-portfolio-new:latest` again before redeploy |
| Local `docker compose up -d` cannot pull the image | run `docker login registry.wsapz.com` on that Docker host and confirm the `ws-portfolio-new:latest` tag exists |
| Proxy returns 502 | confirm Nginx Proxy Manager targets `ws-portfolio-app:3000` |
