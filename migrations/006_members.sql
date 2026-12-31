CREATE TABLE IF NOT EXISTS club_members (
  code VARCHAR(40) PRIMARY KEY,
  qr_token CHAR(36) NOT NULL UNIQUE,
  email VARCHAR(254) NOT NULL UNIQUE,
  full_name VARCHAR(160) NOT NULL,
  student_id VARCHAR(40) UNIQUE,
  department VARCHAR(120) NOT NULL DEFAULT '',
  term VARCHAR(160) NOT NULL,
  member_role VARCHAR(80) NOT NULL DEFAULT 'Member',
  status ENUM('active','inactive','archived') NOT NULL DEFAULT 'active',
  consent BOOLEAN NOT NULL DEFAULT FALSE,
  revision INT UNSIGNED NOT NULL DEFAULT 1,
  INDEX roster_page(status,full_name,code),
  INDEX roster_name(full_name,code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS member_applications (
  application_id CHAR(36) PRIMARY KEY,
  member_code VARCHAR(40) NOT NULL,
  FOREIGN KEY(application_id) REFERENCES cms_inbox(id),
  FOREIGN KEY(member_code) REFERENCES club_members(code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS private_students (
  student_id VARCHAR(40) PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  full_name VARCHAR(160) NOT NULL,
  department VARCHAR(120) NOT NULL,
  revision INT UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB;

INSERT INTO club_members(code,qr_token,email,full_name,term)
SELECT i.member_code,UUID(),i.email,i.full_name,i.subject FROM cms_inbox i
WHERE i.kind='membership' AND i.status='approved' AND i.member_code IS NOT NULL
AND NOT EXISTS (SELECT 1 FROM cms_inbox j WHERE j.kind='membership' AND j.status='approved' AND j.email=i.email AND j.member_code IS NOT NULL AND (j.created_at>i.created_at OR (j.created_at=i.created_at AND j.id>i.id)))
ON DUPLICATE KEY UPDATE code=club_members.code;

INSERT INTO member_applications(application_id,member_code)
SELECT i.id,m.code FROM cms_inbox i JOIN club_members m ON m.email=i.email
WHERE i.kind='membership' AND i.status='approved'
ON DUPLICATE KEY UPDATE application_id=member_applications.application_id;
