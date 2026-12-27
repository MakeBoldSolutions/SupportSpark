---
id: supportspark-build-architecture
type: entity-layer
title: SupportSpark build and deployment Architecture
layer: architecture
source_of_truth:
- script/build.ts
- package.json
- .github/workflows/deploy-preview.yml
last_verified: '2026-12-26'
---

# SupportSpark build and deployment

`npm run build:static` builds the live site. A push to main runs npm ci, that build and the GitHub Pages deployment (ref: `package.json`, `.github/workflows/deploy-preview.yml`). `VITE_API_BASE_URL` changes the API address at build time (ref: `client/src/lib/api-client.ts`).

The full build is part of the retired Express design. It invokes Tailwind CLI for CSS and esbuild for client JavaScript and the CommonJS server bundle at dist/index.cjs. It copies IIS web.config when available and initializes deployment data directories (ref: `script/build.ts`).

The IIS guide describes that retired design and was never verified as a deployment (ref: `.knowledge/guides/deployment-iis.md`).
