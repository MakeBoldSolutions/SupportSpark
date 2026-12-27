<!--
Sync Impact Report
==================
Version change: 1.3.0 → 2.0.0 (MAJOR: hosting, backend and storage requirements replaced)
Why: SupportSpark moves from a demo to a site where people keep private updates about their lives.
Modified principles:
  - Principle IV: password hashing names the property required, not one algorithm; adds rules for private content
  - Principle VIII: member data is stored in a database, with the operational reasons recorded
  - Principle IX: replaced. A static site on GitHub Pages plus the ApiSpark API, instead of IIS + iisnode
  - Technology Stack and Project Structure: match the above
Unchanged: Principles I, II, III, V, VI, VII, X
Impact on existing code:
  - `server/`, `script/deploy-iis.ps1` and the IIS guide are retired. They are not deployed and can be removed separately.
-->

# SupportSpark Constitution

A support network platform helping people share updates with their trusted support network during difficult times.

## Core Principles

### I. Type Safety (NON-NEGOTIABLE)

All code MUST maintain strict type safety through TypeScript and runtime validation.

- TypeScript `strict: true` mode MUST be enabled in tsconfig.json
- All data schemas MUST be defined using Zod in `shared/schema.ts`
- API request/response types MUST be validated at runtime with Zod
- Path aliases (`@/`, `@shared/`) MUST be used for imports
- No `any` types without explicit justification in code comments

**Rationale**: Strong typing prevents runtime errors and enables confident refactoring. Zod provides runtime validation that TypeScript alone cannot.

### II. Testing (NON-NEGOTIABLE)

All features MUST have automated tests to ensure reliability and catch regressions.

- All new features MUST have accompanying test files before merge
- Test files MUST be named `*.test.ts` or `*.test.tsx`
- Test framework: Vitest (preferred) or Jest
- API routes MUST have integration tests
- React hooks SHOULD have unit tests
- TDD cycle encouraged: Write tests → See them fail → Implement → Pass

**Rationale**: Tests enable safe refactoring and prevent regressions. No feature is complete without verification.

### III. UI Component Library (NON-NEGOTIABLE)

All user interface components MUST use the shadcn/ui component library for consistency and accessibility.

- All UI components MUST use shadcn/ui primitives from `@/components/ui/`
- Custom components MUST extend Radix UI primitives when applicable
- Tailwind CSS MUST be used for all styling
- Framer Motion SHOULD be used for animations
- New UI patterns SHOULD be added via `npx shadcn-ui@latest add`

**Rationale**: Consistent, accessible UI reduces cognitive load and ensures WCAG compliance through Radix primitives.

### IV. Security Standards (NON-NEGOTIABLE)

Security protections MUST be implemented before public deployment (beta/production).

- User passwords MUST be stored only as salted hashes from a slow, reviewed algorithm (bcrypt with at least 10 rounds, or PBKDF2 at current OWASP strength)
- Authentication endpoints MUST implement rate limiting before public access
- CSRF protection MUST be implemented for state-changing operations in production
- Session secrets MUST be provided via environment variables (never hardcoded)
- File uploads MUST validate file types and enforce size limits
- SQL injection prevention MUST be ensured through parameterized queries
- Session tokens MUST NOT be readable by script on the page
- The demo MUST NOT read, change or send member data
- Members MUST be able to delete what they wrote and their account
- Logs MUST NOT contain member content, names or email addresses

**Timeline Guidance**:

- Alpha (internal testing): Bcrypt + env variables required
- Beta (limited external): Add rate limiting + CSRF protection
- Production (public): All security measures fully implemented

**Rationale**: Security vulnerabilities can cause irreversible harm. These are minimum viable protections. However, not all security measures are needed for early internal testing—implement progressively as exposure increases.

### V. API Contract Pattern (RECOMMENDED)

API endpoints SHOULD be defined in a shared contract for type-safe client-server communication.

- API routes SHOULD be defined in `shared/routes.ts` as they stabilize
- Route definitions SHOULD include: method, path, input schema (if applicable), response schemas
- Error responses SHOULD use standardized error schemas from `errorSchemas`
- The `buildUrl()` helper SHOULD be used for parameterized URLs
- Breaking API changes MUST increment version or provide migration path

**Prototyping Exception**: During early prototyping, simple endpoint implementations without formal contracts are acceptable. Add contracts when:

- The endpoint design stabilizes
- Multiple clients use the endpoint
- Type safety becomes a maintenance burden

**Rationale**: Shared contracts eliminate client-server type mismatches and enable compile-time API validation. However, requiring contracts for every experimental endpoint creates unnecessary overhead during prototyping. Grow into this pattern as needs emerge.

### VI. State Management (RECOMMENDED)

Server state SHOULD be managed through TanStack React Query for consistency.

- Server state SHOULD be managed via TanStack React Query
- Query keys SHOULD follow the pattern `["/api/resource"]` or `["/api/resource", id]`
- Mutations SHOULD invalidate related queries on success
- Alternative state libraries (Redux, Zustand) MAY be used for complex client-only state
- Client state SHOULD prefer React's built-in useState/useReducer

**Rationale**: React Query provides caching, deduplication, and automatic refetching. Client state should remain simple.

### VII. Code Style & Formatting (NON-NEGOTIABLE)

Consistent code formatting MUST be enforced through tooling.

- ESLint MUST be configured with TypeScript and React rules
- Prettier MUST be configured for consistent formatting
- Pre-commit hooks SHOULD enforce linting before commits (husky/lint-staged)
- All code MUST pass linting before merge
- Import order: external deps → @shared → @/ → relative

**Rationale**: Automated formatting eliminates style debates and ensures consistent, readable code.

### VIII. Data Storage Strategy (NON-NEGOTIABLE)

Storage solutions MUST be chosen based on actual needs, not premature optimization.

- Member data is stored in the SupportSpark database that ApiSpark owns. The justification is operational: real accounts need transactions, backup and complete deletion
- The demo stores its made-up data in the visitor's browser
- Moving to another database MUST be justified by evidence from:
  - Traffic analysis showing scalability needs
  - Load testing revealing performance bottlenecks
  - Operational requirements (backup, replication, transactions)
- Database selection MUST be based on access patterns, scalability requirements, and operational constraints

**Rationale**: What members write cannot be recreated, so storage must survive a failure and forget completely when asked. Beyond that, the smallest database that does the job is the right one.

### IX. Deployment & Hosting Standards (NON-NEGOTIABLE)

The site MUST be a static build on GitHub Pages that uses the ApiSpark API at `makeboldspark.com`.

- `npm run build:static` MUST produce the deployable site
- The API's code, contract, database and deployment belong to the ApiSpark repository
- An API change the site needs MUST be live before the site change is merged, because a merge to `main` deploys the site
- No secret may be part of the static build
- The site MUST be served only over HTTPS and from an origin that the API allows

**Rationale**: One API to host, secure and back up is less work, and less risk to members, than running a second server.

### X. Simplicity First (NON-NEGOTIABLE)

Avoid premature optimization and over-engineering. Build what is needed now, not what might be needed later.

- YAGNI (You Aren't Gonna Need It): Do not add functionality until it is actually required
- KISS (Keep It Simple, Stupid): Prefer simple solutions over complex ones
- Start with the simplest implementation that could possibly work
- Add complexity only when proven necessary by real usage data
- Reject "nice to have" features that aren't solving current problems
- Refactor towards simplicity when complexity accumulates
- Question every dependency, abstraction, and pattern: "Do we need this now?"
- Prototype first, optimize later (only when measurements show the need)

**Examples of Simplicity First**:

- ✓ Use the API that is already running before hosting another (Principle IX)
- ✓ Use React's useState before Redux/Zustand
- ✓ Write inline code before extracting utilities
- ✓ Use direct API calls before setting up API contracts for prototypes
- ✗ Building user roles system before multi-user access is needed
- ✗ Implementing caching before measuring performance problems
- ✗ Creating abstractions for code that's only used once

**Rationale**: Premature optimization wastes time on problems you don't have. Simple code is easier to understand, modify, and debug. Complexity should be earned through demonstrated need, not added speculatively.

## Technology Stack

| Layer      | Technology                                                | Constraint                     |
| ---------- | --------------------------------------------------------- | ------------------------------ |
| Language   | TypeScript 5.x (strict)                                   | MUST remain strict mode        |
| Frontend   | React 19 + Vite                                           | MUST use functional components |
| UI         | shadcn/ui + Radix + Tailwind CSS                          | MUST use these libraries       |
| State      | TanStack React Query                                      | SHOULD for server state        |
| Routing    | Wouter (frontend)                                         | MAY change if needs grow       |
| Backend    | ApiSpark member API (`/api/members/supportspark`)         | MUST NOT add a second server   |
| Auth       | ApiSpark sessions in an HttpOnly cookie                   | MUST NOT store tokens in JS    |
| Validation | Zod                                                       | MUST for all schemas           |
| Testing    | Vitest or Jest                                            | MUST be configured             |
| Linting    | ESLint + Prettier                                         | MUST be configured             |
| Storage    | ApiSpark SQLite database; browser storage for the demo    | Follow Principle VIII          |
| Hosting    | GitHub Pages                                              | Follow Principle IX            |
| Build      | Vite                                                      | MUST output static files       |

## Project Structure

```
client/                    # React frontend (Vite)
  src/
    components/            # Custom + shadcn/ui components
      ui/                  # shadcn/ui primitives (do not edit directly)
    hooks/                 # Custom React hooks (use-*.ts)
    pages/                 # Route-level components
    lib/                   # Utilities, queryClient

shared/                    # Zod schemas for all data models

server/                    # Retired Express backend (not deployed)
```

## Governance

- This constitution supersedes all other development practices
- Amendments require **lead developer approval** with documented rationale
- All PRs and code reviews MUST verify compliance with these principles
- Violations MUST be justified in PR description with business rationale
- Constitution review SHOULD occur quarterly or when major architectural changes are planned

### Amendment Process

1. Propose change with rationale in a dedicated PR
2. Document impact on existing code
3. Obtain lead developer approval
4. Update version following semantic versioning:
   - MAJOR: Backward-incompatible principle changes or removals
   - MINOR: New principles or expanded guidance added
   - PATCH: Clarifications, wording improvements, typo fixes
5. Update `Last Amended` date

**Version**: 2.0.0 | **Ratified**: 2026-02-01 | **Last Amended**: 2026-12-26
