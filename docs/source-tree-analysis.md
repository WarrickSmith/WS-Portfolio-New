# Source map

| Location | Purpose |
| --- | --- |
| `index.html`, `public/` | Metadata, font preload, app icons, static configuration stub and social preview |
| `src/main.tsx`, `src/App.tsx` | React entry and page composition |
| `src/components/` | [Components](component-inventory.md), grouped by page area |
| `src/components/hero/field.ts` | Canvas geometry and lighting |
| `src/data/`, `src/assets/work/` | Profile, cases, cover art, portrait and screenshots |
| `src/styles/main.css` | Style tokens, themes, responsive layouts and motion |
| `src/config/`, `src/tracking/` | Browser configuration and visitor reports |
| `src/hooks/`, `src/types/`, `src/lib/` | Local time hook, types and styling utilities |
| `server/` | Node runtime, contact verification, visitor mail, tests and independent package lock |
| `webpack.*.cjs`, `postcss.config.cjs` | TypeScript, styles, assets and bundling |
| `Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml` | Image build, runtime settings and publication |
