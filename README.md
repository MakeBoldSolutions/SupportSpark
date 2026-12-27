<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind">
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License">
</p>

**Live Site**: [https://support.makeboldspark.com](https://support.makeboldspark.com)

# SupportSpark

> A compassionate support network platform helping people share updates with their trusted circle during life's challenging moments.

SupportSpark provides a **calm, distraction-free space** where members can post journey updates while supporters read and respond with encouragement through threaded conversations. Whether navigating health challenges, life transitions, or personal journeys, SupportSpark keeps your support network informed and connected.

---

## About

SupportSpark is a compassionate support network platform demonstrating role-based access, invitation-only networks, threaded conversations, and calm UI design for sensitive contexts.

**Live Site**: [https://support.makeboldspark.com](https://support.makeboldspark.com)

> Built by [Mark Hazleton](https://markhazleton.com) — Mark Hazleton, Solutions Architect
> SupportSpark is part of the [Make Bold Spark](https://makeboldspark.com) portfolio.

---

## Why SupportSpark?

During difficult times, keeping loved ones updated can be exhausting. SupportSpark solves this by:

- **One update, many readers** — Post once, reach everyone who cares
- **Role-based access** — Members create updates; supporters view and respond
- **Threaded conversations** — Organized, meaningful dialogue instead of scattered messages
- **Invitation-only network** — You control exactly who sees your journey
- **Calming design** — A peaceful teal/sage interface designed for sensitive moments

---

## Features

### For Members (Update Creators)

- Create and delete journey updates
- Post updates with text and images
- Invite people by their email address; the invitation waits for them on the site
- Remove a supporter at any time
- Delete replies, or your whole account

### For Supporters

- Accept or decline invitations
- Read the updates of the people who invited you
- Reply with encouragement and support
- Report a message to the administrator

### Platform Features

- **Accounts approved by an administrator** — A new account can sign in once it is approved
- **Demo** — Explore with made-up people and no account; it stays in your browser
- **Responsive Design** — Works seamlessly on desktop, tablet, and mobile
- **Accessible UI** — Built on Radix primitives for WCAG compliance
- **Type-Safe** — End-to-end TypeScript with Zod runtime validation

---

## Tech Stack

| Layer          | Technology           | Purpose                              |
| -------------- | -------------------- | ------------------------------------ |
| **Frontend**   | React 19 + Vite      | Modern, fast UI with HMR             |
| **UI Library** | shadcn/ui + Radix    | Accessible, customizable components  |
| **Styling**    | Tailwind CSS 4       | Utility-first, calming design system |
| **Animations** | Framer Motion        | Smooth, purposeful transitions       |
| **State**      | TanStack React Query | Server state with caching            |
| **Routing**    | Wouter               | Lightweight client routing           |
| **Backend**    | ApiSpark member API  | Accounts, updates, pictures          |
| **Validation** | Zod                  | Runtime type safety                  |
| **Language**   | TypeScript (strict)  | Full type coverage                   |

---

## Quick Start

### Prerequisites

- **Node.js** 26+
- **npm** or **pnpm**

### Installation

```bash
# Clone the repository
git clone https://github.com/MakeBoldSolutions/SupportSpark.git
cd SupportSpark

# Install dependencies
npm install

# Start the site
npx vite --config vite.config.static.ts --port 5173
```

Open `http://localhost:5173`. The demo works without an API. For real accounts, run
[ApiSpark](https://github.com/MakeBoldSolutions/MakeBoldSpark.com) with `SupportSpark__Enabled=true`,
`SupportSpark__DevelopmentOrigins__0=http://localhost:5173` and its own `ConnectionStrings__SupportSpark`, then start the
site with `VITE_API_BASE_URL` set to that API's address.

### Available Scripts

| Command                | Description                             |
| ---------------------- | --------------------------------------- |
| `npm run build:static` | Build the site that GitHub Pages serves |
| `npm test`             | Run the tests                           |
| `npm run type-check`   | TypeScript type checking                |
| `npm run lint`         | Lint                                    |

---

## Live Site

**[https://support.makeboldspark.com](https://support.makeboldspark.com)** is a static site on GitHub Pages. Accounts,
updates and pictures are kept by the ApiSpark API at `makeboldspark.com`, in a database of their own.

The demo is separate. It uses made-up people, keeps everything in your browser and never contacts the API.

---

## Deployment

A merge to `main` builds and deploys the site. When a change needs a new API route, deploy ApiSpark first.

The Express server in `server/` and the [IIS guide](.knowledge/guides/deployment-iis.md) are from an earlier design. They
are not deployed.

---

## Project Structure

```
SupportSpark/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   │   └── ui/         # shadcn/ui primitives
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Route components
│   │   └── lib/            # Utilities
│   └── public/             # Static assets
│
├── server/                 # Retired Express backend (not deployed)
│
├── shared/                 # Shared code
│   └── schema.ts           # Zod schemas (single source of truth)
│
├── .knowledge/             # Current project knowledge
│   ├── governance/         # Constitution
│   ├── architecture/       # Architectural docs
│   └── guides/             # Product and deployment guides
│
└── .devspark.work/         # Specs, audits and other temporary work
```

---

## Documentation

The repository documentation follows the DevSpark layout.

- Documentation entry point: `.knowledge/guides/documentation-guide.md`
- Governance: `.knowledge/governance/constitution.md`
- Durable product and system docs: `.knowledge/architecture/` and `.knowledge/guides/`
- Feature workspaces: `.devspark.work/specs/`
- Transient audit and session output: `.devspark.work/copilot/`

Start with `.knowledge/guides/documentation-guide.md` when you need to know where a document belongs.

---

## API Overview

The site calls `/api/members/supportspark/*` on `makeboldspark.com` through `client/src/lib/api-client.ts`. The contract is
[supportspark.yaml](https://github.com/MakeBoldSolutions/MakeBoldSpark.com/blob/main/.knowledge/system/contracts/supportspark.yaml)
in the ApiSpark repository. See [API surface](.knowledge/architecture/api-surface.md).

---

## Development Guidelines

This project follows strict development principles defined in the [Constitution](.knowledge/governance/constitution.md):

### Core Principles

1. **Type Safety** — TypeScript strict mode, Zod for runtime validation
2. **Testing** — All features require tests (Vitest)
3. **UI Components** — Use shadcn/ui primitives exclusively
4. **Security** — No tokens in page script, no member data in logs or in the demo
5. **API Contracts** — ApiSpark owns the contract; check every answer with Zod
6. **State Management** — TanStack React Query for server state
7. **Code Style** — ESLint + Prettier enforcement

### Adding New Features

1. Define Zod schema in `shared/schema.ts`
2. Add the route and its contract in ApiSpark
3. Add the call to `api-client.ts` and its demo version to `local-storage-adapter.ts`
4. Create React component using shadcn/ui
5. Write tests
6. Document lasting behavior in `.knowledge/`

---

## Documentation

| Document                                                    | Purpose                           |
| ----------------------------------------------------------- | --------------------------------- |
| [Constitution](.knowledge/governance/constitution.md)       | Project governance and principles |
| [Architecture](.knowledge/architecture/architecture.md)     | System design and data flow       |
| [Patterns](.knowledge/architecture/development-patterns.md) | Common development patterns       |
| [Copilot Instructions](.github/copilot-instructions.md)     | AI assistant context              |

---

## Environment Variables

`VITE_API_BASE_URL` sets the API address at build time. The default is `https://makeboldspark.com`.

---

## Roadmap

- [ ] **Email** — Check addresses, send invitations and reset links
- [ ] **Real-time Updates** — Show new replies without a refresh
- [ ] **Mobile App** — React Native companion

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Ensure code follows [Constitution](.knowledge/governance/constitution.md) principles
4. Write/update tests
5. Commit changes (`git commit -m 'Add amazing feature'`)
6. Push to branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) — Beautiful, accessible components
- [Radix UI](https://www.radix-ui.com/) — Unstyled, accessible primitives
- [TanStack Query](https://tanstack.com/query) — Powerful data synchronization
- [Zod](https://zod.dev/) — TypeScript-first schema validation

---

<p align="center">
  <strong>Built with care for those navigating life's challenges.</strong>
</p>
