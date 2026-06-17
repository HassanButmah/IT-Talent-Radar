# IT Talent Radar

**Hebron University IT Club** — Talent discovery, portfolio, and skill mapping platform.

## Features

- **Skill Intelligence Engine** — ChromaDB semantic search across skills, projects, certificates, and workshops
- **Talent Discovery** — Two-layer search (PostgreSQL + ChromaDB) with skill/level filters
- **Project Showcase** — Full project gallery with technology tags and team info
- **Club Dashboard** — Member stats, skill distribution, top contributors
- **Events System** — Workshops, hackathons, meetings with registration
- **Team Builder** — Auto-suggest teams based on required skills
- **AI Club Assistant** — RAG-powered Q&A using real club data
- **Admin Panel** — User management, event management, analytics

## Tech Stack

- Next.js 15 (App Router) + TypeScript
- TailwindCSS + shadcn/ui + Framer Motion
- PostgreSQL + Prisma ORM
- ChromaDB (vector search)
- JWT + bcrypt authentication

## Quick Start (Local)

### Prerequisites

- Node.js 20+
- Docker (for PostgreSQL and ChromaDB)

### 1. Start infrastructure

```bash
docker compose up postgres chromadb -d
```

### 2. Install dependencies

```bash
npm install
```

### 3. Setup database

```bash
npx prisma db push
npm run db:seed
```

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Demo Accounts

| Role    | Email              | Password     |
|---------|--------------------|--------------|
| Admin   | admin@hebron.edu   | password123  |
| Student | sara@hebron.edu    | password123  |

## Docker (Full Stack)

```bash
docker compose --profile setup up migrate
docker compose up -d
```

App: [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                  # Next.js pages & API routes
│   ├── (auth)/           # Login, Register
│   ├── (app)/            # Protected app pages
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── projects/
│   │   ├── skills/
│   │   ├── club/         # Club features
│   │   └── admin/        # Admin panel
│   └── api/              # REST API endpoints
├── components/           # UI components
└── lib/                  # Auth, ChromaDB, search, etc.
prisma/
├── schema.prisma         # Database schema
└── seed.ts               # Demo data
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | Register new student |
| `/api/auth/login` | POST | Login |
| `/api/search/talent` | GET | Talent search |
| `/api/search/projects` | GET | Project search |
| `/api/assistant` | POST | AI RAG assistant |
| `/api/team-builder` | POST | Team suggestions |
| `/api/analytics` | GET | Dashboard analytics |
| `/api/events` | GET/POST | Events CRUD |
| `/api/admin/users` | GET/PATCH | User management |

## License

MIT — Hebron University IT Club
