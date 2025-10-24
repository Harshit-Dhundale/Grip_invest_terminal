# GripInvest Deployment Guide

## Prerequisites

- **Docker** 20.10+ and **Docker Compose** 2.0+
- **Node.js** 20+ (for local development)
- **npm** 9+

---

## Quick Start with Docker

### 1. Clone and Navigate
```bash
git clone <repository-url>
cd gripinvest_winter_internship_backend
```

### 2. Start All Services
```bash
docker compose up --build -d
```

This will start:
- **MySQL 8.3** on port `3306`
- **Backend (NestJS)** on port `8080`
- **Frontend (Next.js)** on port `3000`

### 3. Check Health
```bash
# Wait for services to be healthy (30-60 seconds)
docker compose ps

# Test backend health
curl http://localhost:8080/api/health

# Expected response:
# {
#   "status": "up",
#   "db": "up",
#   "service": "backend",
#   "time": "2025-10-22T...",
#   "version": "1.0.0"
# }
```

### 4. Access Application
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8080
- **API Docs:** http://localhost:8080/api (Swagger)

### 5. View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db
```

### 6. Stop Services
```bash
docker compose down

# Remove volumes (WARNING: deletes database data)
docker compose down -v
```

---

## Local Development (Without Docker)

### Backend Setup

1. **Navigate to backend:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm ci
   ```

3. **Create `.env` file:**
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables:**
   ```env
   DATABASE_URL="mysql://root:root@localhost:3306/gripinvest"
   JWT_SECRET="your-secret-key-min-32-chars-change-in-production"
   JWT_ISSUER="gripinvest"
   JWT_AUDIENCE="gripinvest-clients"
   JWT_EXPIRES_IN="60m"
   PORT=8080
   NODE_ENV=development
   
   # Optional
   OPENAI_API_KEY="sk-..."
   SMTP_HOST=""
   SMTP_PORT="587"
   SMTP_USER=""
   SMTP_PASS=""
   SMTP_FROM="no-reply@gripinvest.in"
   ADMIN_EMAILS="admin@gripinvest.in"
   RATE_LIMIT_WINDOW_MINUTES="5"
   RATE_LIMIT_MAX="100"
   ```

5. **Start MySQL (via Docker or locally):**
   ```bash
   # Option 1: Docker
   docker run -d \
     --name gripinvest-mysql \
     -e MYSQL_ROOT_PASSWORD=root \
     -e MYSQL_DATABASE=gripinvest \
     -p 3306:3306 \
     mysql:8.3

   # Option 2: Use docker-compose for DB only
   docker compose up db -d
   ```

6. **Run migrations:**
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   
   # Optional: Seed database
   npm run seed
   ```

7. **Start backend:**
   ```bash
   npm run start:dev
   ```

8. **Verify:**
   ```bash
   curl http://localhost:8080/api/health
   ```

### Frontend Setup

1. **Navigate to frontend:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm ci
   ```

3. **Create `.env.local` file:**
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8080
   NODE_ENV=development
   ```

4. **Start frontend:**
   ```bash
   npm run dev
   ```

5. **Access:**
   - Frontend: http://localhost:3000

---

## Testing

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run with coverage
npm run test:cov

# Coverage threshold: ≥75%
```

### Frontend Tests

```bash
cd frontend

# Run all tests
npm test

# Run with coverage
npm run test:cov

# Coverage threshold: ≥75%
```

---

## Database Management

### Migrations

```bash
cd backend

# Create new migration
npx prisma migrate dev --name migration_name

# Apply migrations (production)
npx prisma migrate deploy

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Prisma Studio (Database GUI)

```bash
cd backend
npx prisma studio
```

Access at: http://localhost:5555

---

## Production Deployment

### Environment Variables

**Backend (.env):**
```env
DATABASE_URL="mysql://user:password@host:3306/gripinvest"
JWT_SECRET="<strong-random-secret-min-32-chars>"
JWT_ISSUER="gripinvest"
JWT_AUDIENCE="gripinvest-clients"
JWT_EXPIRES_IN="60m"
PORT=8080
NODE_ENV=production
OPENAI_API_KEY="sk-..."
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_USER="user@example.com"
SMTP_PASS="password"
SMTP_FROM="no-reply@gripinvest.in"
ADMIN_EMAILS="admin@gripinvest.in"
RATE_LIMIT_WINDOW_MINUTES="5"
RATE_LIMIT_MAX="100"
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NODE_ENV=production
```

### Build & Deploy

**Backend:**
```bash
cd backend
npm ci --omit=dev
npx prisma generate
npm run build
npx prisma migrate deploy
npm run start:prod
```

**Frontend:**
```bash
cd frontend
npm ci
npm run build
npm start
```

---

## Docker Compose Configuration

The `docker-compose.yml` includes:

### Services

1. **db (MySQL 8.3)**
   - Port: 3306
   - Healthcheck: `mysqladmin ping`
   - Volume: `dbdata` (persistent storage)

2. **backend (NestJS)**
   - Port: 8080
   - Depends on: `db` (waits for healthy)
   - Healthcheck: `curl /api/health`
   - Auto-runs migrations on startup

3. **frontend (Next.js)**
   - Port: 3000
   - Depends on: `backend` (waits for healthy)
   - Connects to backend via internal network

### Networking

All services are on the same Docker network:
- Frontend → Backend: `http://backend:8080`
- Backend → DB: `mysql://grip:grip@db:3306/gripinvest`

### Volumes

- `dbdata`: Persists MySQL data across container restarts

---

## Troubleshooting

### Backend won't start

```bash
# Check logs
docker compose logs backend

# Common issues:
# 1. Database not ready - wait for healthcheck
# 2. Migration failed - check DATABASE_URL
# 3. Port conflict - change port in docker-compose.yml
```

### Frontend can't connect to backend

```bash
# Check backend health
curl http://localhost:8080/api/health

# Check frontend environment
docker compose exec frontend env | grep NEXT_PUBLIC_API_URL

# Should be: NEXT_PUBLIC_API_URL=http://backend:8080
```

### Database connection errors

```bash
# Check MySQL is running
docker compose ps db

# Check connection from backend
docker compose exec backend npx prisma db execute --stdin <<< "SELECT 1"

# Reset database (WARNING: deletes data)
docker compose down -v
docker compose up -d
```

### Port conflicts

```bash
# Check what's using port
# Windows:
netstat -ano | findstr :3306
netstat -ano | findstr :8080
netstat -ano | findstr :3000

# Change ports in docker-compose.yml if needed
```

---

## API Documentation

- **Swagger UI:** http://localhost:8080/api
- **OpenAPI Spec:** `openapi.generated.yml`
- **Endpoint Map:** `FRONTEND_ENDPOINT_MAP.md`
- **Backend Docs:** `BACKEND_DOCUMENTATION.md`

---

## Support

- **Issues:** Check logs with `docker compose logs -f`
- **Database:** Use Prisma Studio (`npx prisma studio`)
- **API Testing:** Import `backend/postman/GripInvest.postman_collection.json`

---

**Last Updated:** October 22, 2025
