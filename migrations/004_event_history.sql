CREATE TABLE IF NOT EXISTS cms_event_history (
  event_slug VARCHAR(90) NOT NULL,
  snapshot INT UNSIGNED NOT NULL,
  base_revision INT UNSIGNED NOT NULL,
  pending TINYINT NOT NULL,
  payload JSON NOT NULL,
  author_id CHAR(36) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  PRIMARY KEY(event_slug,snapshot),
  FOREIGN KEY(event_slug) REFERENCES events(slug),
  FOREIGN KEY(author_id) REFERENCES admin_users(id),
  CHECK(pending IN (0,1))
) ENGINE=InnoDB;
