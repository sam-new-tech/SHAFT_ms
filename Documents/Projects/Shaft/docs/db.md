# Database Documentation
## Courier & Package Management System

---

## Database Engine
- **Type:** MySQL (v8.0+)
- **ORM:** Sequelize
- **Database Name:** `courier_db`
- **Character Set:** `utf8mb4`
- **Collation:** `utf8mb4_unicode_ci`

---

## Tables Overview

| Table | Description |
|---|---|
| `roles` | Defines user roles (driver, supervisor, manager) |
| `branches` | Company branches or warehouse locations |
| `users` | All system users — drivers, supervisors, managers |
| `packages` | Every registered package and its details |
| `package_status_logs` | Full history of every status change per package |
| `package_handoffs` | Records every time a package changes driver hands |

---

## Table Schemas

---

### `roles`
Stores the three user roles in the system.

```sql
CREATE TABLE roles (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name      ENUM('driver', 'supervisor', 'manager') NOT NULL UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Seed Data:**
```sql
INSERT INTO roles (name) VALUES ('driver'), ('supervisor'), ('manager');
```

---

### `branches`
Represents physical branch offices or warehouse locations.

```sql
CREATE TABLE branches (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  location    VARCHAR(255) NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

### `users`
All employees who access the system.

```sql
CREATE TABLE users (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  branch_id       INT UNSIGNED NOT NULL,
  role_id         INT UNSIGNED NOT NULL,
  full_name       VARCHAR(100) NOT NULL,
  email           VARCHAR(150) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  is_active       TINYINT(1) DEFAULT 1,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (role_id)   REFERENCES roles(id)
);
```

**Notes:**
- `password_hash` stores bcrypt-hashed password — never plain text
- `is_active` allows soft-deletion of users without removing records
- A user belongs to one branch and has one role

---

### `packages`
Core table — every registered package and its current state.

```sql
CREATE TABLE packages (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code              VARCHAR(50) NOT NULL UNIQUE,
  branch_id         INT UNSIGNED NOT NULL,
  registered_by     INT UNSIGNED NOT NULL,   -- driver who registered it
  assigned_driver   INT UNSIGNED,            -- current responsible driver

  sender_name       VARCHAR(100) NOT NULL,
  sender_location   VARCHAR(255) NOT NULL,
  sender_contact    VARCHAR(30),

  recipient_name    VARCHAR(100) NOT NULL,
  delivery_address  VARCHAR(255) NOT NULL,

  payment_status    ENUM('paid', 'unpaid', 'cod') NOT NULL DEFAULT 'unpaid',
  status            ENUM('registered', 'in_transit', 'delivered', 'issue') NOT NULL DEFAULT 'registered',

  pickup_time       DATETIME,
  delivery_time     DATETIME,

  created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (branch_id)       REFERENCES branches(id),
  FOREIGN KEY (registered_by)   REFERENCES users(id),
  FOREIGN KEY (assigned_driver) REFERENCES users(id)
);
```

**Notes:**
- `code` is the human-readable package reference (e.g., `PKG-20250523-001`)
- `registered_by` and `assigned_driver` can differ if the package is handed off
- `status` is updated by the driver at each stage

---

### `package_status_logs`
Audit trail — records every status change, who made it, and when.

```sql
CREATE TABLE package_status_logs (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  package_id   INT UNSIGNED NOT NULL,
  updated_by   INT UNSIGNED NOT NULL,   -- user who made the change
  old_status   ENUM('registered', 'in_transit', 'delivered', 'issue'),
  new_status   ENUM('registered', 'in_transit', 'delivered', 'issue') NOT NULL,
  notes        TEXT,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (package_id) REFERENCES packages(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
);
```

**Notes:**
- Every time `packages.status` changes, a new row is inserted here automatically via application logic (or a MySQL trigger)
- `notes` is optional — used to add context like "delayed at checkpoint"

---

### `package_handoffs`
Records every time a package changes from one driver to another.

```sql
CREATE TABLE package_handoffs (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  package_id      INT UNSIGNED NOT NULL,
  from_driver_id  INT UNSIGNED NOT NULL,
  to_driver_id    INT UNSIGNED NOT NULL,
  location        VARCHAR(255),
  handoff_time    DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (package_id)     REFERENCES packages(id),
  FOREIGN KEY (from_driver_id) REFERENCES users(id),
  FOREIGN KEY (to_driver_id)   REFERENCES users(id)
);
```

**Notes:**
- Every handoff updates `packages.assigned_driver` to `to_driver_id`
- Full handoff chain is reconstructable from this table

---

## Relationships Summary

| Relationship | Type |
|---|---|
| User → Role | Many-to-One |
| User → Branch | Many-to-One |
| Package → Branch | Many-to-One |
| Package → User (registered_by) | Many-to-One |
| Package → User (assigned_driver) | Many-to-One |
| Package → PackageStatusLogs | One-to-Many |
| Package → PackageHandoffs | One-to-Many |
| PackageHandoffs → User (from/to) | Many-to-One |

---

## Indexing Strategy

```sql
-- Speed up package lookups by code
CREATE INDEX idx_package_code ON packages(code);

-- Speed up filtering packages by status
CREATE INDEX idx_package_status ON packages(status);

-- Speed up filtering packages by branch
CREATE INDEX idx_package_branch ON packages(branch_id);

-- Speed up filtering packages by assigned driver
CREATE INDEX idx_package_driver ON packages(assigned_driver);

-- Speed up audit log queries per package
CREATE INDEX idx_status_log_package ON package_status_logs(package_id);

-- Speed up handoff queries per package
CREATE INDEX idx_handoff_package ON package_handoffs(package_id);
```

---

## Naming Conventions

- Table names: **lowercase snake_case**, plural (e.g., `package_handoffs`)
- Column names: **lowercase snake_case** (e.g., `sender_name`)
- Foreign keys: `referenced_table_singular_id` (e.g., `branch_id`, `role_id`)
- Timestamps: always `created_at` and `updated_at`

---

*Database Documentation v1.0 — MySQL + Sequelize*
