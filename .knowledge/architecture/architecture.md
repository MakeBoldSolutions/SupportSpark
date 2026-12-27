# SupportSpark Architecture Guide

> **Long-lasting documentation** for architectural decisions and system design.

## System Overview

SupportSpark is a support network platform enabling users to share journey updates with their trusted support network. It is a static React site on GitHub Pages. ApiSpark, at `makeboldspark.com`, keeps accounts and content in a separate database.

`client/src/lib/backend.ts` chooses where data comes from, for each browser tab:

- **Real account:** `api-client.ts` calls ApiSpark. The session is an HttpOnly cookie that page script cannot read.
- **Demo:** `local-storage-adapter.ts` keeps made-up people and content in the browser and never calls the API.

Both give the hooks the same shapes. Changing between them clears everything loaded for the previous person.

## Architecture Principles

### 1. Checked Answers

ApiSpark owns the contract (`.knowledge/system/contracts/supportspark.yaml` in its repository). The client checks every
answer against the Zod schemas in `shared/schema.ts`, so an unexpected answer is an error and not a broken page.

### 2. Component Hierarchy

```
┌─────────────────────────────────────────┐
│                 App.tsx                 │
│    (Routing, Auth Provider, Layout)     │
└─────────────────────────────────────────┘
                    │
    ┌───────────────┼───────────────┐
    ▼               ▼               ▼
┌─────────┐   ┌─────────┐   ┌─────────────┐
│  Pages  │   │  Pages  │   │    Pages    │
│  (Auth) │   │ (Dash)  │   │ (Supporters)│
└─────────┘   └─────────┘   └─────────────┘
    │               │               │
    ▼               ▼               ▼
┌─────────────────────────────────────────┐
│         Custom Components               │
│  (NavBar, Dialogs, Card layouts)        │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│         shadcn/ui Primitives            │
│    (Button, Card, Dialog, Input)        │
└─────────────────────────────────────────┘
```

### 3. Data Flow

```
User Action
    │
    ▼
┌─────────────────────┐
│   React Component   │
│   (useMutation)     │
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  TanStack Query     │
│  (Cache, Dedupe)    │
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  backend()          │
│  API or demo        │
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  ApiSpark + SQLite  │
│  or browser storage │
└─────────────────────┘
```

## Key Design Decisions

### Why ApiSpark and Not Our Own Server?

- One API to host, secure and back up
- The Express server in `server/` was never deployed; it is retired

### Why Are Pictures Prepared in the Browser?

- Redrawing a photo removes the location and phone details stored in it before it leaves the device
- Pictures upload before the update is published, so a failed upload never leaves a half-published update

### Why Wouter Over React Router?

- Minimal bundle size (~1KB vs ~13KB)
- Simple API sufficient for current needs
- Easy migration path if needs grow

### Why shadcn/ui?

- Copy-paste ownership (not npm dependency)
- Full customization control
- Radix primitives ensure accessibility
- Consistent with Tailwind CSS workflow

## Module Boundaries

| Module                   | Responsibility                | Dependencies      |
| ------------------------ | ----------------------------- | ----------------- |
| `client/src/pages/`      | Route-level UI, data fetching | hooks, components |
| `client/src/hooks/`      | Business logic, React Query   | shared/schema     |
| `client/src/components/` | Reusable UI elements          | ui primitives     |
| `client/src/lib/`        | API client, demo, pictures    | shared/schema     |
| `shared/schema.ts`       | Type definitions              | Zod               |

## Error Handling Strategy

1. The API answers with a `message` written for the person, which the site shows
2. A failed action keeps what the person typed
3. A 401 means the session ended: loaded data is cleared and the sign-in page opens

## Security

- ApiSpark checks access on every request. Hiding a button in the site is not a permission.
- Only the owner and accepted supporters can read an update. Anyone else gets "not found".
- Pictures linked from other sites in a message are not loaded, because loading one would tell that site who is reading.
- The privacy notice (`client/src/pages/Privacy.tsx`) states what is kept. Change it when that changes.

---

**Last Updated**: 2026-12-26 | **Constitution Reference**: `.knowledge/governance/constitution.md`
