# WS-Portfolio-New

Portfolio site for Warrick Smith, AI Orchestration Engineer. Single-page, dark, motion-led: a canvas "orchestration field" hero, scroll-driven project features with shared-element case studies, a five-stage method track and a contact form.

Built on React 19, TypeScript 6, Tailwind CSS 4, Framer Motion 12 and Webpack 5. Content lives in `src/data/site.ts` and `src/data/projects.ts`.

Planned production target: `https://ws.wsapz.com`

## Stack

- React 19.2.x
- TypeScript 6.0.x
- Tailwind CSS 4
- Framer Motion 12
- Geist and Geist Mono (self-hosted via Fontsource)
- Webpack 5
- EmailJS + reCAPTCHA
- Docker multi-stage runtime on Node 24 Alpine, served by `server/server.mjs` (static site + SMTP visitor endpoint)

## Local Development

```bash
git clone https://github.com/WarrickSmith/ws-portfolio-new.git
cd ws-portfolio-new
npm install
cp .env.example .env
npm run dev
```

The dev server runs on `http://localhost:3000`.

## Environment Configuration

Development uses `.env` through `dotenv-webpack`.

Production uses runtime injection:

```text
container env -> docker-entrypoint.sh -> /dist/config.js -> window.__ENV -> src/config/env.ts
```

Supported client-safe variables are documented in [.env.example](./.env.example) and [stack.env.example](./stack.env.example).

## Docker

Docker Compose pulls the published image from the private registry:

```bash
docker compose up -d
```

`docker-compose.yml` uses `registry.wsapz.com/ws-portfolio-new:latest` with `pull_policy: always`.
Log in to `registry.wsapz.com` on the Docker host before running Compose.

## CI/CD

`.github/workflows/ci.yml` publishes on pushes to `main`:

1. Check out the repository
2. Log in to `registry.wsapz.com` with username `warrick`
3. Build the existing multi-stage `Dockerfile`
4. Push `registry.wsapz.com/ws-portfolio-new:latest`

The workflow uses the GitHub secret `REGISTRY_PASSWORD` and intentionally passes no application environment values as Docker build args.

## Deployment

Portainer remains the runtime deployment surface:

1. Use [`docker-compose.yml`](./docker-compose.yml) as the stack file.
2. Import runtime env vars from `stack.env`.
3. Deploy `registry.wsapz.com/ws-portfolio-new:latest`.
4. Let `docker-entrypoint.sh` generate `config.js` from those env vars at startup.

## Verification

This repo intentionally has no automated unit/integration test framework.

Use:

- `npm run build`
- `docker compose config`
- manual browser verification

## Visitor notifications

Unique-visitor emails (new and returning, with what each visitor looked at) are described in [docs/visitor-notifications.md](./docs/visitor-notifications.md). Set the `SMTP_*` variables on the container to send them from the server with no EmailJS monthly cap; without them the browser uses EmailJS. Visit the live site once with `?owner=on` to stop your own browser sending them.

## Documentation

- [docs/index.md](./docs/index.md)
- [docs/development-guide.md](./docs/development-guide.md)
- [docs/deployment-guide.md](./docs/deployment-guide.md)
- [NGINX-DEPLOYMENT.md](./NGINX-DEPLOYMENT.md)
