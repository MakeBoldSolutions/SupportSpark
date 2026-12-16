---
id: supportspark-build-architecture
type: entity-layer
title: SupportSpark build and deployment Architecture
layer: architecture
source_of_truth:
- script/build.ts
- package.json
- .github/workflows/deploy-preview.yml
last_verified: '2026-09-21'
---

# SupportSpark build and deployment

The full build invokes Tailwind CLI for CSS and esbuild for client JavaScript and the CommonJS server bundle at dist/index.cjs. It copies IIS web.config when available and initializes deployment data directories (ref: `script/build.ts`).

A separate Vite configuration builds the static preview. GitHub Pages deployment runs npm ci and the static Vite build on configured branch pushes (ref: `package.json`, `.github/workflows/deploy-preview.yml`).

Builds and deployments were not run during knowledge initialization. Existing IIS guidance is retained as documentation, not evidence of a verified deployment (ref: `.knowledge/guides/deployment-iis.md`).
