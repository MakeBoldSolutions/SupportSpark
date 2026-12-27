# GitHub Copilot Instructions for SupportSpark

## Project Overview

SupportSpark is a support network platform helping people share updates with their trusted support network during difficult times. Built with React 19 and TypeScript as a static site on GitHub Pages. Accounts and content are kept by the ApiSpark API at `makeboldspark.com`.

## Governance

**ALL CODE AND DOCUMENTATION MUST COMPLY WITH THE PROJECT CONSTITUTION**

📘 **Constitution Location**: [.knowledge/governance/constitution.md](../.knowledge/governance/constitution.md)

The constitution defines 10 core principles (Type Safety, Testing, UI Components, Security, API Contracts, State Management, Code Style, Data Storage, Deployment, and Simplicity First). Review it before making any architectural decisions.

## Documentation Standards

### Generated Documentation Location

**ALL Copilot-generated documentation MUST be saved under `/.devspark.work/copilot/`**

**Naming Convention**: `session-{YYYY-MM-DD}/`

Examples:
- `/.devspark.work/copilot/session-2026-02-03/architecture-review.md`
- `/.devspark.work/copilot/session-2026-02-03/refactoring-plan.md`
- `/.devspark.work/copilot/session-2026-02-03/bug-analysis.md`

**Folder Structure**:
```
.knowledge/              # Current project knowledge
├── governance/          # Constitution and decisions
├── architecture/        # Architecture, data model, API surface, site map, patterns
├── entities/            # Evidence-backed subsystem records
└── guides/              # Product overview, deployment, documentation guide
.devspark.work/          # Temporary work
├── specs/               # Feature specifications (spec-driven development)
├── audit/               # Audit reports
└── copilot/             # Copilot-generated session documentation
    └── session-{date}/  # Date-based session folders
```

### Documentation Types

- **Architecture decisions**: `/.devspark.work/copilot/session-{date}/architecture-*.md`
- **Feature specifications**: `/.devspark.work/copilot/session-{date}/spec-*.md`
- **Bug investigations**: `/.devspark.work/copilot/session-{date}/bug-*.md`
- **Refactoring plans**: `/.devspark.work/copilot/session-{date}/refactor-*.md`
- **Code reviews**: `/.devspark.work/copilot/session-{date}/review-*.md`

## Technology Stack

### Frontend
- **Framework**: React 19 (functional components only)
- **Build Tool**: Vite
- **UI Library**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS
- **Routing**: Wouter
- **State**: TanStack React Query (server state), useState/useReducer (client state)
- **Animations**: Framer Motion

### Backend
- **API**: ApiSpark member API, called only from `client/src/lib/api-client.ts`; the contract lives in the ApiSpark repository
- **Demo**: `client/src/lib/local-storage-adapter.ts`, browser only; it must never call the API
- **Auth**: HttpOnly session cookie set by ApiSpark; never keep tokens in page script
- **Retired**: the Express server in `server/` is not deployed; do not add to it
- **Validation**: Zod (all schemas in `shared/schema.ts`)

### Development
- **Package Manager**: npm
- **Testing**: Vitest (preferred) or Jest
- **Linting**: ESLint + Prettier
- **Build Output**: static files in `dist-static/`

## Code Generation Rules

### Type Safety (NON-NEGOTIABLE)
- ✅ Always use TypeScript with `strict: true`
- ✅ Define all schemas with Zod in `shared/schema.ts`
- ✅ Use path aliases: `@/` (client), `@shared/` (shared)
- ❌ Never use `any` without explicit justification in comments
- ✅ Validate all API inputs/outputs at runtime with Zod

### UI Components (NON-NEGOTIABLE)
- ✅ Use shadcn/ui components from `@/components/ui/`
- ✅ Extend Radix UI primitives when needed
- ✅ Use Tailwind CSS for all styling (no inline styles or CSS modules)
- ✅ Suggest `npx shadcn-ui@latest add <component>` for missing components
- ❌ Never create custom UI primitives that duplicate shadcn/ui

### Testing (NON-NEGOTIABLE)
- ✅ Generate test files alongside feature implementation
- ✅ Name test files `*.test.ts` or `*.test.tsx`
- ✅ Write integration tests for all API routes
- ✅ Write unit tests for React hooks
- ✅ Use Vitest syntax (compatible with Jest)

### API Development (RECOMMENDED)
- ✅ Define stable API routes in `shared/routes.ts`
- ✅ Use standardized error schemas from `shared/schema.ts`
- ✅ During prototyping, simple endpoints without contracts are acceptable
- ✅ Add contracts when endpoints stabilize or have multiple clients

### Security (NON-NEGOTIABLE)
- ✅ Hash passwords with bcrypt (minimum 10 rounds)
- ✅ Use environment variables for secrets (never hardcode)
- ✅ Implement rate limiting before public access
- ✅ Add CSRF protection for production deployments
- ✅ Validate file uploads (type and size)

### Code Style (NON-NEGOTIABLE)
- ✅ Follow existing ESLint + Prettier configuration
- ✅ Import order: external deps → `@shared/` → `@/` → relative
- ✅ Use descriptive variable names
- ✅ Add JSDoc comments for complex functions
- ✅ Keep functions small and focused

### Simplicity First (NON-NEGOTIABLE)
- ✅ Start with the simplest implementation
- ✅ Use JSON file storage before databases
- ✅ Use React's useState before Redux/Zustand
- ✅ Write inline code before extracting utilities
- ❌ Don't add features until they're actually needed (YAGNI)
- ❌ Don't prematurely optimize
- ❌ Don't create abstractions for single-use code

## File Structure Patterns

### Client Structure
```
client/src/
├── components/          # React components
│   ├── ui/             # shadcn/ui primitives (DO NOT EDIT)
│   └── *.tsx           # Custom components
├── hooks/              # Custom hooks (use-*.ts)
├── pages/              # Route-level components
└── lib/                # Utilities and queryClient
```

### Shared Structure
```
shared/
└── schema.ts           # Zod schemas for all data models
```

## Common Tasks

### Adding a New Feature
1. Define Zod schema in `shared/schema.ts`
2. Add the route and its contract in ApiSpark
3. Add the call to `api-client.ts` and its demo version to `local-storage-adapter.ts`
4. Create React component using shadcn/ui primitives
5. Write tests (`*.test.ts` or `*.test.tsx`)
6. Document in `/.devspark.work/copilot/session-{date}/`

### Adding a New API Endpoint
```typescript
// 1. In ApiSpark: add the route, its tests and its entry in supportspark.yaml, and deploy it.

// 2. shared/schema.ts: describe the answer
export const thingSchema = z.object({ id: z.number(), name: z.string() });

// 3. client/src/lib/api-client.ts: call it and check the answer (see the existing calls)
// 4. client/src/lib/local-storage-adapter.ts: the demo version, which never calls the API

// 5. client/src/hooks/use-things.ts: reach either one through backend()
export function useThings() {
  return useQuery({ queryKey: ["/api/things"], queryFn: () => backend().getThings() });
}
```

### Adding a New shadcn/ui Component
```bash
npx shadcn-ui@latest add dialog
```

Then import and use:
```typescript
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
```

## Deployment Context

- **Target Platform**: GitHub Pages; a merge to `main` deploys
- **Build Command**: `npm run build:static`
- **Order**: deploy an API change in ApiSpark before merging the site change that needs it
- **Storage**: SupportSpark database owned by ApiSpark
- **Environment Variables**: `VITE_API_BASE_URL` (build time) changes the API address

## Key References

| Document | Purpose | Location |
|----------|---------|----------|
| Constitution | Project governance and principles | [.knowledge/governance/constitution.md](../.knowledge/governance/constitution.md) |
| Architecture | System design and data flow | [.knowledge/architecture/architecture.md](../.knowledge/architecture/architecture.md) |
| Development Patterns | Common code patterns | [.knowledge/architecture/development-patterns.md](../.knowledge/architecture/development-patterns.md) |
| IIS Deployment | Deployment guide | [.knowledge/guides/deployment-iis.md](../.knowledge/guides/deployment-iis.md) |
| README | Project overview | [README.md](../README.md) |

## When in Doubt

1. **Check the Constitution** - It supersedes all other guidance
2. **Keep it Simple** - YAGNI (You Aren't Gonna Need It)
3. **Test Everything** - No feature is complete without tests
4. **Type Everything** - TypeScript strict mode is non-negotiable
5. **Document Generated Work** - Save to `/.devspark.work/copilot/session-{date}/`

## Version Control

When suggesting commits:
- Use conventional commit format: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
- Reference constitution principles when relevant
- Keep commits atomic and focused

---

**Last Updated**: 2026-02-24
**Constitution Version**: 1.3.0
