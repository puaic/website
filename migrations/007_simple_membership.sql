-- Additive membership-intake fields; existing records remain unchanged.
ALTER TABLE cms_inbox MODIFY COLUMN email VARCHAR(254) NULL;
ALTER TABLE cms_inbox ADD COLUMN IF NOT EXISTS student_id VARCHAR(40) NULL;
ALTER TABLE cms_inbox ADD COLUMN IF NOT EXISTS phone VARCHAR(24) NULL;
ALTER TABLE cms_inbox ADD COLUMN IF NOT EXISTS public_consent BOOLEAN NOT NULL DEFAULT FALSE;
CREATE UNIQUE INDEX IF NOT EXISTS campaign_student ON cms_inbox(campaign,student_id);
ALTER TABLE club_members MODIFY COLUMN email VARCHAR(254) NULL;
ALTER TABLE club_members ADD COLUMN IF NOT EXISTS phone VARCHAR(24) NULL;
