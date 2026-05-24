# Shaft Courier Backend

Express REST API for the Courier & Package Management System. Uses **mysql2** (parameterized SQL, no ORM), JWT auth, RBAC, and background agents.

## Prerequisites

- Node.js 20+
- MySQL 8.0+

## Setup

1. **Install dependencies**

   ```bash
   cd backend
   npm install
   ```

2. **Configure environment**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` — set `DB_*`, and `JWT_SECRET` (minimum 32 characters).

3. **Create database and tables**

   ```bash
   mysql -u root -p < sql/001_schema.sql
   mysql -u root -p < sql/002_seed.sql
   ```

4. **Create first manager**

   ```bash
   npm run bootstrap
   ```

5. **Start server**

   ```bash
   npm run dev
   ```

   API base: `http://localhost:3000/api`

## API Overview

| Prefix | Description |
|--------|-------------|
| `POST /api/auth/login` | Login (rate-limited) |
| `POST /api/auth/logout` | Logout (blocklists JWT) |
| `GET /api/auth/me` | Current user |
| `/api/users` | User CRUD (manager) |
| `/api/branches` | Branch CRUD (manager) |
| `/api/packages` | Package operations |
| `/api/handoffs` | Driver handoffs |
| `/api/notifications` | In-app notifications |
| `/api/flags` | Anomaly flags |
| `/api/reports` | Daily/weekly reports |

Send JWT as: `Authorization: Bearer <token>`

## Security

- bcrypt password hashing (cost 12)
- JWT with blocklist on logout
- Login rate limiting (10 / 15 min per IP)
- Helmet, CORS allowlist, input validation
- Parameterized SQL only
- Role + branch-scoped access

## Background Agents

- **Notification** — on package register, status change, handoff
- **Audit log** — auto-writes `package_status_logs` on status change
- **Anomaly** — cron every 30 min, flags stale packages
- **Daily report** — cron at 23:59
- **Token cleanup** — cron at 02:00

## Smoke Test (curl)

```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"manager@example.com","password":"YourPass1"}' \
  | jq -r '.data.token')

# Health
curl http://localhost:3000/api/health

# List branches
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/branches
```

## Project Structure

```
backend/
├── sql/           # Schema + seed
├── src/
│   ├── agents/    # Event + cron workers
│   ├── config/    # env, db pool
│   ├── controllers/
│   ├── middleware/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   └── validators/
├── scripts/       # bootstrap-manager.js
└── server.js
```
