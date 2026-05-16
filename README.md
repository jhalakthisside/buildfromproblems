# BuildFromProblems

A social platform where people post real-world problems and developers build solutions from them. Think **Reddit + Product Hunt + GitHub Showcase**.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS 3 |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB, Mongoose ODM |
| Auth | JWT (access + refresh tokens), bcrypt |
| State | Zustand |
| Deployment | Docker, Docker Compose |

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Docker)
- npm

### 1. Clone and setup environment
```bash
cp .env.example .env
# Edit .env with your values
```

### 2. Start MongoDB (via Docker)
```bash
docker-compose up mongodb -d
```

### 3. Install & run backend
```bash
cd server
npm install
npm run seed   # Seed demo data
npm run dev    # Starts on http://localhost:5000
```

### 4. Install & run frontend
```bash
cd client
npm install
npm run dev    # Starts on http://localhost:5173
```

### 5. Full stack with Docker
```bash
docker-compose up --build
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
# MongoDB:  localhost:27017
```

## Demo Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@bfp.com | password123 | Admin |
| alex@example.com | password123 | User |
| sarah@example.com | password123 | User |
| mike@example.com | password123 | User |
| priya@example.com | password123 | User |

## Features

- **Problem Posts**: Create, upvote, comment, bookmark, and share real-world problems
- **Build Showcase**: Attach projects you've built from problem ideas
- **Nested Comments**: Threaded comment system with upvotes
- **Feed System**: Latest, Trending, Top feeds with infinite scroll
- **Categories**: 11 categories from College Problems to Startup Ideas
- **User Profiles**: Reputation, badges, followers, social links
- **Notifications**: Real-time-ready notification system
- **Search**: Full-text search across posts
- **Moderation**: Report system with admin dashboard
- **Dark Theme**: Premium glassmorphism UI inspired by Linear/Discord

## Project Structure

```
├── server/           # Express.js API
│   ├── src/
│   │   ├── config/       # DB, env, CORS
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/    # Auth, validation, error handling
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # Express routes
│   │   ├── services/     # Business logic
│   │   ├── utils/        # JWT, trending, errors
│   │   └── seed/         # Demo data seeder
│   └── ...
├── client/           # React frontend
│   ├── src/
│   │   ├── components/   # UI & feature components
│   │   ├── pages/        # Route pages
│   │   ├── store/        # Zustand stores
│   │   ├── lib/          # API client
│   │   └── types/        # TypeScript types
│   └── ...
├── docker-compose.yml
└── .env.example
```

## API Endpoints

See [docs/api.md](docs/api.md) for full API documentation.

## License

MIT
