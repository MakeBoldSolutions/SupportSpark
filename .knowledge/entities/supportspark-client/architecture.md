---
id: supportspark-client-architecture
type: entity-layer
title: SupportSpark client Architecture
layer: architecture
source_of_truth:
- client/src/App.tsx
- client/src/lib/queryClient.ts
- client/src/lib/api-client.ts
- client/src/lib/backend.ts
- package.json
last_verified: '2026-12-26'
---

# SupportSpark client

The client owns public home, authentication and demo routes plus protected dashboard, supporter and conversation views. Wouter uses hash routing; React Query supplies the shared query client (ref: `client/src/App.tsx`, `client/src/lib/queryClient.ts`).

Hooks reach data through `backend()`, which is the ApiSpark client or, in a tab where the demo is on, browser storage (ref: `client/src/lib/backend.ts`). Signing in, signing out, a 401 and the demo switch clear everything loaded before (ref: `client/src/hooks/use-auth.ts`, `client/src/lib/queryClient.ts`).

Photos are redrawn before upload, which removes the location stored in them (ref: `client/src/lib/images.ts`).

The product supports sharing journey updates with trusted supporters (ref: `README.md`, `.knowledge/guides/product-overview.md`). UI code lives under `client/src`; page and hook tests exercise the actual page components and pass (ref: `client/src/pages/Dashboard.test.tsx`, `client/src/hooks/use-auth.test.tsx`).
