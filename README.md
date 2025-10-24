# GripInvest Monorepo

## Structure

```
├── backend/          → NestJS API (moved from root)
│   ├── src/         → Application source code
│   ├── test/        → Unit and integration tests
│   ├── prisma/      → Database schema and migrations
│   ├── postman/     → API collection
│   └── Dockerfile   → Backend container image
├── docker-compose.yml → Orchestrates backend + MySQL
└── (frontend/)      → To be added
```

## Quick Start

### Development

```bash
# Start backend in dev mode
npm run backend:dev

# Run tests with coverage
npm run test:cov
```

### Docker

```bash
# Build and start all services (backend + database)
docker compose up --build

# Health check
curl http://localhost:8080/api/health
```

## Backend Commands

All backend-specific commands can be run from the root:

- **`npm run backend:dev`** - Start development server with hot reload
- **`npm run backend:build`** - Build production bundle
- **`npm run backend:start`** - Start production server
- **`npm run backend:test`** - Run unit tests
- **`npm run backend:test:cov`** - Run tests with coverage report

Or navigate to `backend/` and use the scripts directly:

```bash
cd backend
npm ci
npm run test:cov
npm run start:dev
```

## Documentation

See **[backend/README.md](backend/README.md)** for detailed backend documentation, API endpoints, and architecture.

## Migration Notes

The backend was moved from root to `backend/` directory to prepare for a monorepo structure. All paths, configs, and Docker builds have been updated accordingly. The root now serves as a lightweight orchestrator.
