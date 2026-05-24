# Shaft Courier Frontend

Modern, responsive React app for the Courier & Package Management System (light theme).

## Prerequisites

- Node.js 20+
- Backend API running on port 3000

## Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173

## Demo accounts

| Email | Password | Role |
|-------|----------|------|
| manager@demo.com | Admin1234 | Manager |
| supervisor@demo.com | Admin1234 | Supervisor |
| driver@demo.com | Admin1234 | Driver |

## Features

- Role-based dashboards (driver, supervisor, manager)
- Package registration, status updates, handoffs
- User & branch management (manager)
- Notifications, flags, reports
- Mobile-first responsive layout

## Build

```bash
npm run build
npm run preview
```
