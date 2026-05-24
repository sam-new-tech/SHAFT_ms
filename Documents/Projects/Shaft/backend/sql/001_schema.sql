CREATE DATABASE IF NOT EXISTS courier_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE courier_db;

-- roles
CREATE TABLE IF NOT EXISTS roles (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       ENUM('driver', 'supervisor', 'manager') NOT NULL UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- branches
CREATE TABLE IF NOT EXISTS branches (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  location   VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- users
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  branch_id     INT UNSIGNED NOT NULL,
  role_id       INT UNSIGNED NOT NULL,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  is_active     TINYINT(1) DEFAULT 1,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- packages
CREATE TABLE IF NOT EXISTS packages (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code              VARCHAR(50) NOT NULL UNIQUE,
  branch_id         INT UNSIGNED NOT NULL,
  registered_by     INT UNSIGNED NOT NULL,
  assigned_driver   INT UNSIGNED,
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
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (registered_by) REFERENCES users(id),
  FOREIGN KEY (assigned_driver) REFERENCES users(id)
);

-- package_status_logs
CREATE TABLE IF NOT EXISTS package_status_logs (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  package_id INT UNSIGNED NOT NULL,
  updated_by INT UNSIGNED NOT NULL,
  old_status ENUM('registered', 'in_transit', 'delivered', 'issue'),
  new_status ENUM('registered', 'in_transit', 'delivered', 'issue') NOT NULL,
  notes      TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (package_id) REFERENCES packages(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- package_handoffs
CREATE TABLE IF NOT EXISTS package_handoffs (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  package_id     INT UNSIGNED NOT NULL,
  from_driver_id INT UNSIGNED NOT NULL,
  to_driver_id   INT UNSIGNED NOT NULL,
  location       VARCHAR(255),
  handoff_time   DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (package_id) REFERENCES packages(id),
  FOREIGN KEY (from_driver_id) REFERENCES users(id),
  FOREIGN KEY (to_driver_id) REFERENCES users(id)
);

-- notifications (agent)
CREATE TABLE IF NOT EXISTS notifications (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  package_id INT UNSIGNED,
  type       VARCHAR(50) NOT NULL,
  message    TEXT NOT NULL,
  is_read    TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (package_id) REFERENCES packages(id)
);

-- package_flags (agent)
CREATE TABLE IF NOT EXISTS package_flags (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  package_id  INT UNSIGNED NOT NULL,
  reason      TEXT NOT NULL,
  is_resolved TINYINT(1) DEFAULT 0,
  resolved_by INT UNSIGNED,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME,
  FOREIGN KEY (package_id) REFERENCES packages(id),
  FOREIGN KEY (resolved_by) REFERENCES users(id)
);

-- daily_reports (agent)
CREATE TABLE IF NOT EXISTS daily_reports (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  branch_id  INT UNSIGNED NOT NULL,
  date       DATE NOT NULL,
  registered INT DEFAULT 0,
  delivered  INT DEFAULT 0,
  issues     INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  UNIQUE KEY uk_branch_date (branch_id, date)
);

-- token_blocklist (agent)
CREATE TABLE IF NOT EXISTS token_blocklist (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  token_hash VARCHAR(64) NOT NULL,
  jti        VARCHAR(36),
  expires_at DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_token_hash (token_hash),
  INDEX idx_jti (jti),
  INDEX idx_expires (expires_at)
);

-- indexes
CREATE INDEX idx_package_code ON packages(code);
CREATE INDEX idx_package_status ON packages(status);
CREATE INDEX idx_package_branch ON packages(branch_id);
CREATE INDEX idx_package_driver ON packages(assigned_driver);
CREATE INDEX idx_status_log_package ON package_status_logs(package_id);
CREATE INDEX idx_handoff_package ON package_handoffs(package_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_flags_resolved ON package_flags(is_resolved);
