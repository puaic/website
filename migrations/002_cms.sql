CREATE TABLE IF NOT EXISTS cms_environment (
  singleton TINYINT PRIMARY KEY CHECK (singleton=1),
  scope_name VARCHAR(20) NOT NULL,
  database_name VARCHAR(64) NOT NULL,
  runtime_name VARCHAR(32) NOT NULL,
  active_committee VARCHAR(64) NULL,
  generation BIGINT UNSIGNED NOT NULL DEFAULT 1,
  UNIQUE KEY unique_runtime (runtime_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cms_documents (
  id VARCHAR(64) PRIMARY KEY,
  kind VARCHAR(32) NOT NULL,
  version_no INT UNSIGNED NOT NULL,
  live_version INT UNSIGNED NULL,
  deleted_at DATETIME(3) NULL,
  updated_at DATETIME(3) NOT NULL,
  updated_by CHAR(36) NOT NULL,
  INDEX cms_list(kind,deleted_at,updated_at),
  INDEX cms_live(kind,live_version),
  FOREIGN KEY (updated_by) REFERENCES admin_users(id),
  CHECK (live_version IS NULL OR (live_version <= version_no AND deleted_at IS NULL))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cms_versions (
  doc_id VARCHAR(64) NOT NULL,
  revision INT UNSIGNED NOT NULL,
  payload JSON NOT NULL,
  author_id CHAR(36) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  PRIMARY KEY(doc_id,revision),
  FOREIGN KEY (doc_id) REFERENCES cms_documents(id),
  FOREIGN KEY (author_id) REFERENCES admin_users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cms_routes (
  kind VARCHAR(32) NOT NULL,
  slug VARCHAR(90) NOT NULL,
  doc_id VARCHAR(64) NOT NULL,
  PRIMARY KEY(kind,slug),
  INDEX route_doc(doc_id),
  FOREIGN KEY (doc_id) REFERENCES cms_documents(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cms_inbox (
  id CHAR(36) PRIMARY KEY,
  kind ENUM('contact','membership') NOT NULL,
  campaign VARCHAR(64),
  form_revision INT UNSIGNED,
  email VARCHAR(254) NOT NULL,
  full_name VARCHAR(160) NOT NULL,
  subject VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('new','read','approved','rejected','waitlisted','archived') NOT NULL DEFAULT 'new',
  notes TEXT NOT NULL,
  member_code VARCHAR(40) UNIQUE,
  revision INT UNSIGNED NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL,
  UNIQUE KEY campaign_email(campaign,email),
  INDEX inbox_page(kind,status,created_at),
  FOREIGN KEY(campaign,form_revision) REFERENCES cms_versions(doc_id,revision),
  CHECK ((kind='membership' AND campaign IS NOT NULL AND form_revision IS NOT NULL) OR (kind='contact' AND campaign IS NULL AND form_revision IS NULL))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cms_attendance (
  reference_id CHAR(24) PRIMARY KEY,
  checked_in TINYINT NOT NULL,
  admin_id CHAR(36) NOT NULL,
  changed_at DATETIME(3) NOT NULL,
  FOREIGN KEY(reference_id) REFERENCES registrations(reference_id),
  FOREIGN KEY(admin_id) REFERENCES admin_users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cms_media (
  id CHAR(36) PRIMARY KEY,
  asset_id VARCHAR(128) NOT NULL UNIQUE,
  public_id VARCHAR(240) NOT NULL UNIQUE,
  asset_version BIGINT UNSIGNED NOT NULL,
  digest CHAR(64) NOT NULL UNIQUE,
  byte_size INT UNSIGNED NOT NULL,
  alt VARCHAR(240) NOT NULL,
  uploader CHAR(36) NOT NULL,
  uploaded_at DATETIME(3) NOT NULL,
  INDEX media_dates(uploaded_at),
  FOREIGN KEY (uploader) REFERENCES admin_users(id)
) ENGINE=InnoDB;
