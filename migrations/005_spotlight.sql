CREATE TABLE IF NOT EXISTS event_options (
  event_slug VARCHAR(90) PRIMARY KEY,
  settings JSON NOT NULL,
  FOREIGN KEY(event_slug) REFERENCES events(slug)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS event_waitlist (
  reference_id CHAR(24) PRIMARY KEY,
  event_slug VARCHAR(90) NOT NULL,
  revision INT UNSIGNED NOT NULL,
  email VARCHAR(254) NOT NULL,
  student_id VARCHAR(40),
  answers JSON NOT NULL,
  created_at DATETIME(3) NOT NULL,
  UNIQUE KEY wait_email(event_slug,email),
  UNIQUE KEY wait_student(event_slug,student_id),
  INDEX wait_order(event_slug,created_at),
  FOREIGN KEY(event_slug,revision) REFERENCES registration_forms(event_slug,revision)
) ENGINE=InnoDB;
