USE courier_db;

INSERT IGNORE INTO roles (id, name) VALUES
  (1, 'driver'),
  (2, 'supervisor'),
  (3, 'manager');

INSERT IGNORE INTO branches (id, name, location) VALUES
  (1, 'Kigali Branch A', 'Kigali, Rwanda');
