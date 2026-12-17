CREATE TABLE IF NOT EXISTS admin_roles (
  role_name VARCHAR(20) PRIMARY KEY
) ENGINE=InnoDB;
INSERT INTO admin_roles(role_name) VALUES ('owner'),('editor'),('reviewer') ON DUPLICATE KEY UPDATE role_name=VALUES(role_name);

CREATE TABLE IF NOT EXISTS admin_users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  role_name VARCHAR(20) NOT NULL,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL,
  FOREIGN KEY (role_name) REFERENCES admin_roles(role_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS events (
  slug VARCHAR(90) PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(60) NOT NULL,
  description TEXT NOT NULL,
  venue VARCHAR(200) NOT NULL,
  stage ENUM('draft','published','archived') NOT NULL,
  starts_at DATETIME(3) NOT NULL,
  ends_at DATETIME(3) NOT NULL,
  opens_at DATETIME(3) NOT NULL,
  closes_at DATETIME(3) NOT NULL,
  capacity INT UNSIGNED NOT NULL,
  booked INT UNSIGNED NOT NULL DEFAULT 0,
  revision INT UNSIGNED NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  INDEX event_schedule(stage, starts_at),
  CHECK (booked <= capacity AND capacity > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS registration_forms (
  event_slug VARCHAR(90) NOT NULL,
  revision INT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL,
  PRIMARY KEY(event_slug, revision),
  FOREIGN KEY (event_slug) REFERENCES events(slug)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS form_fields (
  event_slug VARCHAR(90) NOT NULL,
  revision INT UNSIGNED NOT NULL,
  field_id VARCHAR(50) NOT NULL,
  position_no INT NOT NULL,
  definition JSON NOT NULL,
  PRIMARY KEY(event_slug, revision, field_id),
  UNIQUE KEY field_order(event_slug, revision, position_no),
  FOREIGN KEY (event_slug, revision) REFERENCES registration_forms(event_slug, revision)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS registrations (
  reference_id CHAR(24) PRIMARY KEY,
  event_slug VARCHAR(90) NOT NULL,
  revision INT UNSIGNED NOT NULL,
  full_name VARCHAR(160) NOT NULL,
  email VARCHAR(254) NOT NULL,
  student_id VARCHAR(40),
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  consent_at DATETIME(3) NOT NULL,
  UNIQUE KEY event_email(event_slug,email),
  UNIQUE KEY event_student(event_slug,student_id),
  UNIQUE KEY submission_form(reference_id,event_slug,revision),
  INDEX review_queue(event_slug,status,consent_at),
  FOREIGN KEY (event_slug,revision) REFERENCES registration_forms(event_slug,revision)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS registration_answers (
  reference_id CHAR(24) NOT NULL,
  event_slug VARCHAR(90) NOT NULL,
  revision INT UNSIGNED NOT NULL,
  field_id VARCHAR(50) NOT NULL,
  response_json JSON NOT NULL,
  PRIMARY KEY(reference_id,field_id),
  FOREIGN KEY (reference_id,event_slug,revision) REFERENCES registrations(reference_id,event_slug,revision),
  FOREIGN KEY (event_slug,revision,field_id) REFERENCES form_fields(event_slug,revision,field_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS registration_history (
  id CHAR(36) PRIMARY KEY,
  reference_id CHAR(24) NOT NULL,
  admin_id CHAR(36),
  status ENUM('pending','approved','rejected') NOT NULL,
  changed_at DATETIME(3) NOT NULL,
  INDEX decision_time(reference_id,changed_at),
  FOREIGN KEY (reference_id) REFERENCES registrations(reference_id),
  FOREIGN KEY (admin_id) REFERENCES admin_users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admin_audit (
  id CHAR(36) PRIMARY KEY,
  admin_id CHAR(36) NOT NULL,
  operation VARCHAR(48) NOT NULL,
  target_id VARCHAR(100) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  INDEX audit_time(admin_id,created_at),
  FOREIGN KEY (admin_id) REFERENCES admin_users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket CHAR(64) PRIMARY KEY,
  hits INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX limit_expiry(expires_at)
) ENGINE=InnoDB;
