CREATE TABLE IF NOT EXISTS cms_state (
  singleton TINYINT PRIMARY KEY CHECK (singleton=1),
  committee_id VARCHAR(64),
  generation BIGINT UNSIGNED NOT NULL DEFAULT 1,
  FOREIGN KEY(committee_id) REFERENCES cms_documents(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS cms_sessions (
  admin_id CHAR(36) PRIMARY KEY,
  issued_after BIGINT NOT NULL,
  FOREIGN KEY(admin_id) REFERENCES admin_users(id)
) ENGINE=InnoDB;
