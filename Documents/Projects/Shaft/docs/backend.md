# Backend Documentation
## Courier & Package Management System

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (v20+) |
| Framework | Express.js |
| Authentication | JWT (JSON Web Tokens) |
| Database | MySQL |
| ORM | Sequelize |
| Password Hashing | bcrypt |
| Environment Config | dotenv |
| API Style | REST |

---

## Project Folder Structure

```
/courier-backend
│
├── /src
│   ├── /config
│   │   ├── db.js              # MySQL connection via Sequelize
│   │   └── env.js             # Environment variable loader
│   │
│   ├── /models
│   │   ├── User.js
│   │   ├── Role.js
│   │   ├── Branch.js
│   │   ├── Package.js
│   │   ├── PackageHandoff.js
│   │   └── PackageStatusLog.js
│   │
│   ├── /controllers
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── packageController.js
│   │   ├── handoffController.js
│   │   └── branchController.js
│   │
│   ├── /routes
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── packageRoutes.js
│   │   ├── handoffRoutes.js
│   │   └── branchRoutes.js
│   │
│   ├── /middleware
│   │   ├── authMiddleware.js   # Verifies JWT token
│   │   └── roleMiddleware.js   # Checks role permissions
│   │
│   ├── /utils
│   │   └── generateToken.js    # JWT sign helper
│   │
│   └── app.js                  # Express app entry point
│
├── /tests
├── .env
├── package.json
└── server.js                   # Starts the HTTP server
```

---

## Authentication

### Login Flow
1. User submits `email` + `password`
2. Server finds user by email, verifies password with `bcrypt.compare()`
3. If valid, server returns a signed **JWT token** (expires in 8h)
4. Client stores token and sends it in every request via `Authorization: Bearer <token>`
5. `authMiddleware.js` verifies the token on protected routes
6. `roleMiddleware.js` checks if the user's role is allowed to access the route

### JWT Payload
```json
{
  "id": 1,
  "email": "driver@company.com",
  "role": "driver",
  "branch_id": 2
}
```

---

## Environment Variables (`.env`)

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=courier_db
DB_USER=root
DB_PASSWORD=yourpassword
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=8h
```

---

## API Endpoints

### Auth Routes — `/api/auth`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/login` | Login with email & password, returns JWT | Public |
| POST | `/logout` | Invalidate session (client-side token removal) | Authenticated |
| GET | `/me` | Returns current logged-in user info | Authenticated |

---

### User Routes — `/api/users`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/` | List all users | Manager |
| POST | `/` | Create a new user (driver/supervisor) | Manager |
| GET | `/:id` | Get user details | Manager, Supervisor |
| PUT | `/:id` | Update user info | Manager |
| DELETE | `/:id` | Deactivate a user | Manager |

---

### Branch Routes — `/api/branches`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/` | List all branches | Manager |
| POST | `/` | Create a new branch | Manager |
| GET | `/:id` | Get branch details | Manager, Supervisor |
| PUT | `/:id` | Update branch info | Manager |

---

### Package Routes — `/api/packages`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/` | List all packages (filterable by status, branch, driver) | Manager, Supervisor |
| POST | `/` | Register a new package | Driver |
| GET | `/:id` | Get full package details + status history | All roles |
| PUT | `/:id/status` | Update package status (in transit, delivered, issue) | Driver |
| GET | `/:id/logs` | Get full audit trail for a package | Manager, Supervisor |

**Sample POST `/api/packages` Request Body:**
```json
{
  "code": "PKG-20250523-001",
  "sender_name": "Alice Mutoni",
  "sender_location": "Kigali - Branch A",
  "sender_contact": "+250788000001",
  "recipient_name": "Bob Nkusi",
  "delivery_address": "Huye District, Southern Province",
  "payment_status": "paid",
  "branch_id": 1
}
```

---

### Handoff Routes — `/api/handoffs`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/` | Record a package handoff between two drivers | Driver |
| GET | `/package/:package_id` | Get all handoffs for a specific package | Manager, Supervisor |

**Sample POST `/api/handoffs` Request Body:**
```json
{
  "package_id": 12,
  "to_driver_id": 5,
  "location": "Musanze Checkpoint"
}
```

---

## Role-Based Access Summary

| Endpoint Group | Driver | Supervisor | Manager |
|---|---|---|---|
| Auth | ✅ | ✅ | ✅ |
| View own packages | ✅ | ✅ | ✅ |
| Register packages | ✅ | ❌ | ❌ |
| Update package status | ✅ | ❌ | ❌ |
| View all packages | ❌ | ✅ | ✅ |
| View audit logs | ❌ | ✅ | ✅ |
| Manage users | ❌ | ❌ | ✅ |
| Manage branches | ❌ | ❌ | ✅ |

---

## Error Response Format

All errors return a consistent JSON structure:

```json
{
  "success": false,
  "message": "Unauthorized access",
  "code": 401
}
```

## Success Response Format

```json
{
  "success": true,
  "data": { ... }
}
```

---

*Backend Documentation v1.0 — Node.js + Express + MySQL + JWT*
