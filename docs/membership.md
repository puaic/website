# Membership operations (committee handover)

Membership and event registration are separate. A membership application is not an approved member; an event participant is not automatically a member.

## Recruit without code
1. In Admin → Membership create a campaign, set the title and opening/closing dates, add optional custom questions when needed, and publish.
2. Students apply with full name, Student ID and phone/WhatsApp. Email is not required; no automatic messages are sent. Phone remains private. Public verification consent is optional.
3. Under Membership applications, review and approve an actual applicant. Approval creates or links a club member in the same transaction. A new member starts as General Member; an administrator can update the designation. Repeat applications preserve existing member status and identity.
4. On the public Membership Verify page, a student enters their ID. Only an active, consented member's name and saved designation are displayed. Archiving or removing consent hides the record. No phone/email is returned. Renewals, member status and consent are managed separately from applications.
5. For each event, use Events → that event → Participants to search, filter, approve, check in and export the event's own list.

## Import an already approved roster
- From Google Forms/Sheets or Excel, review the roster and export UTF-8 CSV. Keep Student IDs and phone numbers as text so leading zeros are preserved.
- Download the simple CSV template in Membership. Required fields: student_id, full_name, designation (e.g. General Member). Phone is optional; a blank phone is stored as NULL, never zero or an invented number. The template includes the phone column for convenience. Extra columns are ignored. Use one row per student; maximum 1,000 approved rows per CSV (400 KB).
- Select the term, preview the CSV, fix blank or invalid values and duplicate IDs, then confirm. Existing Student IDs are skipped without overwriting, with conflicts marked for manual review. Use Download import-ready CSV for the four-column format. When re-importing, enable Fill previously missing phone numbers to fill only empty phones where the Student ID and name match; all other fields, including status and consent, stay unchanged. Duplicate IDs within the same CSV and invalid required fields must be corrected. Tick the public consent setting only when every imported person has explicitly given permission for public display. Import is for approved members only, not unreviewed applicants.
- The private university directory is separate and never grants membership. Its existing legacy CSV remains available. Club member imports and exports use an active authenticated owner session, with a signed preview required for approved roster import. Download QR card works for active, consented club members within the authenticated owner session. Private directory imports/exports and administrator access changes retain recent Google sign-in checks.

## Removing test or obsolete entries
Use application Archive and member Archived status (remove public consent as well). Trash a test campaign from the content editor/recycle bin. This hides the test entries while preserving the audit trail; it is not permanent deletion. Do not delete unrelated records or mix synthetic data with live registrations.

## Release and recovery
- Migration 006 precedes additive migration 007. Confirm the intended database marker, runtime identity, migration ledger and verified recovery before making schema changes. The existing local runner rejects production.
- Migration 007 makes inbox/member email nullable, adds campaign Student ID, phone and explicit consent, and adds a campaign/student uniqueness constraint. Existing email values and event data are preserved. Old approved applications can continue using existing identifiers; review legacy approvals without codes.
- Grant only the existing restricted runtime permissions on membership tables. Never put migration credentials in Vercel. Keep branch-specific authentication and callback origins aligned. Never run sample submissions on production.
- The preview-only integration test verifies actual application POST, invalid/duplicate submissions, approval, name/designation, CSV preview and confirmation, existing data protection, event isolation, and archives its exact QA fixtures. Run only using preview database and credentials; do not use real people.
- Production requires separate approval and a verified isolated backup restoration. Keep additive schema changes during rollback; reconcile older software's approval records before reopening verification.
