# Agent & Automation Documentation
## Courier & Package Management System

---

## Overview

This document defines all **background agents, automated workers, event-driven triggers, and scheduled jobs** that run alongside the REST API to power the intelligence layer of the system. These agents handle notifications, anomaly detection, audit logging, and scheduled reporting — without any manual action from users.

---

## Agent Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                        REST API (Express)                      │
│                                                                │
│   POST /packages     PUT /status     POST /handoffs  ...       │
└────────────────────┬───────────────────────────────────────────┘
                     │  emits events
                     ▼
┌────────────────────────────────────────────────────────────────┐
│                     Event Bus (EventEmitter / Bull Queue)       │
│                                                                │
│   package.registered   status.updated   handoff.recorded  ...  │
└────┬──────────────┬──────────────────┬──────────────────┬──────┘
     │              │                  │                  │
     ▼              ▼                  ▼                  ▼
┌─────────┐  ┌──────────────┐  ┌────────────┐  ┌──────────────────┐
│ Notif.  │  │  Audit Log   │  │  Anomaly   │  │  Scheduled Jobs  │
│ Agent   │  │  Agent       │  │  Agent     │  │  Agent           │
└─────────┘  └──────────────┘  └────────────┘  └──────────────────┘
```

**Stack:**
- Event Bus: Node.js built-in `EventEmitter` (simple) or **Bull** (Redis-backed queues for production)
- Scheduler: **node-cron**
- Notifications: In-app (database-stored) + future email via **Nodemailer**

---

## Agent 1 — Notification Agent

**Purpose:** Generates and stores internal notifications for supervisors and managers whenever a meaningful event occurs on a package.

**Trigger:** Event-driven — fires when specific events are emitted by the API.

### Events Handled

| Event | Notification Generated | Recipients |
|---|---|---|
| `package.registered` | "Package PKG-001 registered by [Driver]" | Supervisor of driver's branch |
| `status.updated → in_transit` | "Package PKG-001 is now in transit" | Supervisor |
| `status.updated → delivered` | "Package PKG-001 delivered by [Driver]" | Supervisor + Manager |
| `status.updated → issue` | "⚠️ Issue reported on PKG-001 by [Driver]" | Supervisor + Manager |
| `handoff.recorded` | "PKG-001 handed off from [Driver A] to [Driver B]" | Supervisor |

### Notification Schema (DB Table: `notifications`)

```sql
CREATE TABLE notifications (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,         -- who receives it
  package_id   INT UNSIGNED,                  -- related package (nullable)
  type         VARCHAR(50) NOT NULL,          -- e.g. 'package.delivered'
  message      TEXT NOT NULL,
  is_read      TINYINT(1) DEFAULT 0,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id)    REFERENCES users(id),
  FOREIGN KEY (package_id) REFERENCES packages(id)
);
```

### Agent Logic (Pseudocode)

```javascript
eventBus.on('status.updated', async ({ package, updatedBy, newStatus }) => {
  const supervisor = await getSupervisorForBranch(package.branch_id);
  const manager    = await getManagerForBranch(package.branch_id);

  const message = `Package ${package.code} status changed to ${newStatus} by ${updatedBy.full_name}`;

  await createNotification({ user_id: supervisor.id, package_id: package.id, type: 'status.updated', message });

  if (newStatus === 'delivered' || newStatus === 'issue') {
    await createNotification({ user_id: manager.id, package_id: package.id, type: 'status.updated', message });
  }
});
```

### API Endpoints for Notifications

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications` | Get unread notifications for logged-in user |
| PUT | `/api/notifications/:id/read` | Mark a notification as read |
| PUT | `/api/notifications/read-all` | Mark all as read |

---

## Agent 2 — Audit Log Agent

**Purpose:** Automatically records every status change to `package_status_logs` without requiring the developer to manually insert log rows in every controller.

**Trigger:** Event-driven — fires on every `status.updated` event.

### Logic

```javascript
eventBus.on('status.updated', async ({ package, updatedBy, oldStatus, newStatus, notes }) => {
  await db.PackageStatusLog.create({
    package_id: package.id,
    updated_by: updatedBy.id,
    old_status: oldStatus,
    new_status: newStatus,
    notes:      notes || null,
  });
});
```

This keeps audit logic **centralized** — controllers only emit the event; the agent handles persistence.

### Handoff Audit

```javascript
eventBus.on('handoff.recorded', async ({ packageId, fromDriver, toDriver, location }) => {
  await db.PackageHandoff.create({
    package_id:     packageId,
    from_driver_id: fromDriver.id,
    to_driver_id:   toDriver.id,
    location:       location,
  });

  // Also update assigned driver on the package
  await db.Package.update(
    { assigned_driver: toDriver.id },
    { where: { id: packageId } }
  );
});
```

---

## Agent 3 — Anomaly Detection Agent

**Purpose:** Monitors packages for signs of delay, stagnation, or unreported issues and automatically flags them for supervisor review.

**Trigger:** Scheduled — runs every **30 minutes** via `node-cron`.

### Checks Performed

#### 3.1 — Stale "In Transit" Packages
Packages that have been `in_transit` for more than **24 hours** without a status update are flagged.

```javascript
cron.schedule('*/30 * * * *', async () => {
  const threshold = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago

  const stalePackages = await db.Package.findAll({
    where: {
      status: 'in_transit',
      updated_at: { [Op.lt]: threshold }
    }
  });

  for (const pkg of stalePackages) {
    await flagPackage(pkg, 'No update in over 24 hours — possible delay');
  }
});
```

#### 3.2 — Registered But Not Picked Up
Packages still in `registered` status after **4 hours** of creation.

```javascript
const unactedPackages = await db.Package.findAll({
  where: {
    status: 'registered',
    created_at: { [Op.lt]: new Date(Date.now() - 4 * 60 * 60 * 1000) }
  }
});
```

#### 3.3 — Unresolved Issues
Packages in `issue` status that haven't been updated in **2 hours**.

### Flag Schema (DB Table: `package_flags`)

```sql
CREATE TABLE package_flags (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  package_id   INT UNSIGNED NOT NULL,
  reason       TEXT NOT NULL,
  is_resolved  TINYINT(1) DEFAULT 0,
  resolved_by  INT UNSIGNED,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  resolved_at  DATETIME,

  FOREIGN KEY (package_id)  REFERENCES packages(id),
  FOREIGN KEY (resolved_by) REFERENCES users(id)
);
```

### API Endpoints for Flags

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/flags` | List all unresolved flags | Supervisor, Manager |
| PUT | `/api/flags/:id/resolve` | Mark a flag as resolved | Supervisor, Manager |

---

## Agent 4 — Scheduled Report Agent

**Purpose:** Generates daily and weekly summaries of operations and stores them for managers to view on their dashboard.

**Trigger:** Scheduled via `node-cron`.

### Schedules

| Job | Schedule | Description |
|---|---|---|
| Daily Summary | Every day at **11:59 PM** | Packages registered, delivered, issues, per branch |
| Weekly Summary | Every **Sunday at 11:59 PM** | Week totals + driver performance per branch |

### Daily Summary Logic

```javascript
cron.schedule('59 23 * * *', async () => {
  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));

  const branches = await db.Branch.findAll();

  for (const branch of branches) {
    const registered = await db.Package.count({ where: { branch_id: branch.id, created_at: { [Op.gte]: startOfDay } } });
    const delivered  = await db.Package.count({ where: { branch_id: branch.id, status: 'delivered', updated_at: { [Op.gte]: startOfDay } } });
    const issues     = await db.Package.count({ where: { branch_id: branch.id, status: 'issue', updated_at: { [Op.gte]: startOfDay } } });

    await db.DailyReport.create({
      branch_id:   branch.id,
      date:        new Date(),
      registered,
      delivered,
      issues,
    });
  }
});
```

### Report Schema (DB Table: `daily_reports`)

```sql
CREATE TABLE daily_reports (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  branch_id    INT UNSIGNED NOT NULL,
  date         DATE NOT NULL,
  registered   INT DEFAULT 0,
  delivered    INT DEFAULT 0,
  issues       INT DEFAULT 0,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (branch_id) REFERENCES branches(id)
);
```

### API Endpoints for Reports

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/reports/daily` | Get daily reports (filter by date, branch) | Manager |
| GET | `/api/reports/weekly` | Get weekly summary | Manager |

---

## Agent 5 — Token Cleanup Agent

**Purpose:** Removes expired or invalidated JWT tokens from a blocklist table (used for logout support).

**Trigger:** Scheduled — every day at **2:00 AM**.

```javascript
cron.schedule('0 2 * * *', async () => {
  await db.TokenBlocklist.destroy({
    where: {
      expires_at: { [Op.lt]: new Date() }
    }
  });
});
```

### Token Blocklist Schema

```sql
CREATE TABLE token_blocklist (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  token      TEXT NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Event Reference

All events emitted by the API and consumed by agents:

| Event Name | Emitted When | Payload |
|---|---|---|
| `package.registered` | New package created | `{ package, registeredBy }` |
| `status.updated` | Package status changes | `{ package, updatedBy, oldStatus, newStatus, notes }` |
| `handoff.recorded` | Package changes driver | `{ package, fromDriver, toDriver, location }` |
| `user.created` | New user added | `{ user, createdBy }` |
| `flag.created` | Anomaly agent flags a package | `{ package, reason }` |
| `flag.resolved` | Supervisor resolves a flag | `{ flag, resolvedBy }` |

---

## Full Database Tables Added by Agents

| Table | Added By |
|---|---|
| `notifications` | Notification Agent |
| `package_flags` | Anomaly Detection Agent |
| `daily_reports` | Scheduled Report Agent |
| `token_blocklist` | Token Cleanup Agent |

---

## Dependencies to Install

```bash
npm install bull ioredis node-cron nodemailer
```

| Package | Purpose |
|---|---|
| `bull` | Redis-backed job queue for reliable event processing |
| `ioredis` | Redis client (required by Bull) |
| `node-cron` | Cron-based job scheduler |
| `nodemailer` | Future email notifications (ready to plug in) |

---

*Agent & Automation Documentation v1.0 — Node.js + MySQL + Bull + node-cron*
