# Membership operations

Owners open Membership in the existing admin workspace. Approval creates a private member and links the application in the same transaction. Existing members keep their status and ID on repeat applications. Changing an application later does not remove membership. Use the member status control separately.

The campaign title supplies the initial term. Review it and enter the Student ID, department and university email before enabling self-verification. Never infer identity from free text. Record permission for all displayed fields before ticking consent. Renewal means editing the term and explicitly restoring active status if needed. Status is manual. Archiving or removing consent hides the record from verification. Inactive consented records show inactive.

Use the private directory only for authorized university data. It never grants membership. CSV accepts a UTF-8 header as shown in the editor, one record per line, quoted commas and doubled quotes. Matching requires both email and ID. Changes reset public consent. Confirmation checks revisions and commits the entire batch or rolls back. Exports cover the filter up to 1,000 records. Reauthenticate before downloading cards or exports.

## Release

- Run migration 006 after 001–005 using the existing isolated migration runner in scripts/migrate.ts. Confirm the database marker, runtime identity and backup first. Never use event-only setup for the CMS.
- In the intended schema grant the restricted runtime SELECT, INSERT and UPDATE on club_members and private_students, and SELECT and INSERT on member_applications. See scripts/cms-bootstrap.ts for fresh installs. Never put migration credentials in Vercel.
- Existing approved applications with issued IDs are linked by normalized email. The newest approved application with an ID supplies the canonical code. Original application IDs stay in the inbox. Review any legacy approvals without codes and approve them again if needed. Reconcile approvals made by older software during a rollback before reopening verification.
- Set the existing branch-specific AUTH_URL and Google callback /api/auth/callback/google to the same trusted origin. Student lookup requires a verified Google Workspace email and hosted domain pu.edu.bd. Test with a consenting account on isolated Preview. QR URLs use the issuing origin and a fragment. Reissue test cards on the live origin after release.
- Run node --conditions=react-server --import tsx --test tests/membership.integration.ts only with the disposable TLS puaic_test lab at 127.0.0.1, CMS_ENABLED=1, a test owner, AUTH_URL on loopback and the existing test connection settings. The test creates synthetic records.
- Production requires separate approval and a verified isolated backup restoration. Keep the additive tables during rollback.
