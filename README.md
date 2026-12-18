<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" alt="Express">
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
> SupportSpark is part of the [Make Bold Spark](https://makeboldspark.com) portfolio of technical demonstrations.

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

- Create and manage journey conversations
- Post updates with text and images
- Invite trusted supporters via email
- Control supporter access (accept/reject)
- View supporter engagement

### For Supporters

- Receive invitations from members
- Read journey updates in real-time
- Reply with encouragement and support
- Threaded replies for organized conversations

### Platform Features

- **Demo Mode** — Explore functionality without creating an account
- **Responsive Design** — Works seamlessly on desktop, tablet, and mobile
- **Accessible UI** — Built on Radix primitives for WCAG compliance
- **Type-Safe** — End-to-end TypeScript with Zod runtime validation

---

## Tech Stack

| Layer          | Technology             | Purpose                              |
| -------------- | ---------------------- | ------------------------------------ |
| **Frontend**   | React 19 + Vite        | Modern, fast UI with HMR             |
| **UI Library** | shadcn/ui + Radix      | Accessible, customizable components  |
| **Styling**    | Tailwind CSS 4         | Utility-first, calming design system |
| **Animations** | Framer Motion          | Smooth, purposeful transitions       |
| **State**      | TanStack React Query   | Server state with caching            |
| **Routing**    | Wouter                 | Lightweight client routing           |
| **Backend**    | Express 5              | RESTful API server                   |
| **Auth**       | Passport.js + Sessions | Secure authentication                |
| **Validation** | Zod                    | Runtime type safety                  |
| **Language**   | TypeScript (strict)    | Full type coverage                   |

---

## Quick Start

### Prerequisites

- **Node.js** 26+
- **npm** or **pnpm**

### Installation

```bash
# Clone the repository
git clone https://github.com/MarkHazleton/SupportSpark.git
cd SupportSpark

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5000`

### Available Scripts

| Command         | Description                       |
| --------------- | --------------------------------- |
| `npm run dev`   | Start development server with HMR |
| `npm run build` | Build for production              |
| `npm start`     | Run production build              |
| `npm run check` | TypeScript type checking          |

---

## Live Site

The live site is hosted at **[https://support.makeboldspark.com](https://support.makeboldspark.com)**.

A static GitHub Pages preview also runs entirely in your browser with no backend server — all data is stored in localStorage.

- **Register** with any email/password to explore
- **Pre-seeded demo data** appears automatically on first registration
- **Reset Demo Data** in the banner to start fresh

### Static Build

```bash
# Build for GitHub Pages
npm run build:static

# Preview locally
npx vite preview --config vite.config.static.ts
```

---

## Deployment

### Windows 11 + IIS (Production)

SupportSpark is designed for production deployment on **Windows 11 with IIS**. The application uses **iisnode** to host the Node.js backend through IIS.

#### Automated Deployment

Use the PowerShell deployment script:

```powershell
# Run as Administrator
.\script\deploy-iis.ps1
```

This script will:

- Build the application
- Copy files to `C:\NUGET\SupportSpark\artifacts\iis`
- Install production dependencies
- Set folder permissions
- Create and configure IIS site

#### Manual Deployment

See the comprehensive [IIS Deployment Guide](.knowledge/guides/deployment-iis.md) for:

- Prerequisites (IIS, iisnode, URL Rewrite)
- Step-by-step deployment instructions
- SSL/TLS configuration
- Database setup for production
- Troubleshooting guide

#### Build Output

The build process (`npm run build`) creates:

- `dist/index.cjs` — Compiled Express server (CommonJS for iisnode)
- `dist/public/` — Frontend static files
- `dist/web.config` — IIS configuration with URL rewrite rules

For other deployment options (Docker, cloud platforms), see the constitution principle VIII for build requirements.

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
├── server/                 # Express backend
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # API route handlers
│   └── storage.ts          # Data persistence layer
│
├── shared/                 # Shared code
│   ├── schema.ts           # Zod schemas (single source of truth)
│   └── routes.ts           # API contracts
│
├── data/                   # JSON storage (development)
│   ├── users.json
│   ├── supporters.json
│   └── conversations/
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

Core conversation and supporter endpoints are defined in `shared/routes.ts`. Authentication, demo, quote, and upload endpoints currently live directly in `server/routes.ts`.

### Authentication

| Endpoint         | Method | Description        |
| ---------------- | ------ | ------------------ |
| `/api/register`  | POST   | Create new account |
| `/api/login`     | POST   | Authenticate user  |
| `/api/logout`    | POST   | End session        |
| `/api/auth/user` | GET    | Get current user   |

### Conversations

| Endpoint                          | Method | Description               |
| --------------------------------- | ------ | ------------------------- |
| `/api/conversations`              | GET    | List user's conversations |
| `/api/conversations`              | POST   | Create new conversation   |
| `/api/conversations/:id`          | GET    | Get conversation details  |
| `/api/conversations/:id/messages` | POST   | Add message/reply         |
| `/api/conversations/:id/images`   | POST   | Upload conversation image |

### Supporters

| Endpoint                     | Method | Description              |
| ---------------------------- | ------ | ------------------------ |
| `/api/supporters`            | GET    | List supporters          |
| `/api/supporters/invite`     | POST   | Invite by email          |
| `/api/supporters/:id/status` | PATCH  | Accept/reject invitation |

### Demo and Utility

| Endpoint                    | Method | Description                  |
| --------------------------- | ------ | ---------------------------- |
| `/api/demo/login/patient`   | POST   | Sign in as demo member       |
| `/api/demo/login/supporter` | POST   | Sign in as demo supporter    |
| `/api/demo/info`            | GET    | Return demo identity summary |
| `/api/quotes`               | GET    | Return quote content         |

---

## Development Guidelines

This project follows strict development principles defined in the [Constitution](.knowledge/governance/constitution.md):

### Core Principles

1. **Type Safety** — TypeScript strict mode, Zod for runtime validation
2. **Testing** — All features require tests (Vitest)
3. **UI Components** — Use shadcn/ui primitives exclusively
4. **Security** — bcrypt for passwords, env vars for secrets
5. **API Contracts** — Define all routes in `shared/routes.ts`
6. **State Management** — TanStack React Query for server state
7. **Code Style** — ESLint + Prettier enforcement

### Adding New Features

1. Define Zod schema in `shared/schema.ts`
2. Add route contract in `shared/routes.ts`
3. Implement handler in `server/routes.ts`
4. Create React component using shadcn/ui
5. Write tests
6. Document lasting behavior in `.knowledge/`

---

## Documentation

| Document                                                  | Purpose                           |
| --------------------------------------------------------- | --------------------------------- |
| [Constitution](.knowledge/governance/constitution.md)     | Project governance and principles |
| [Architecture](.knowledge/architecture/architecture.md)     | System design and data flow       |
| [Patterns](.knowledge/architecture/development-patterns.md) | Common development patterns       |
| [IIS Deployment](.knowledge/guides/deployment-iis.md) | Windows 11 + IIS deployment guide |
| [Copilot Instructions](.github/copilot-instructions.md)   | AI assistant context              |

---

## Environment Variables

```bash
# Required for production
SESSION_SECRET=your-secure-session-secret

# Optional: Database (when migrating from file storage)
DATABASE_URL=postgresql://user:pass@host:5432/db
```

---

## Roadmap

- [ ] **Testing Infrastructure** — Vitest configuration
- [ ] **Production Database** — PostgreSQL via Drizzle ORM
- [ ] **Real-time Updates** — WebSocket notifications
- [ ] **File Uploads** — S3-compatible image storage
- [ ] **Email Notifications** — Supporter invitation emails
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
