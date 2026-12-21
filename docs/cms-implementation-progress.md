# CMS implementation ledger

Base 5992e38. Keep production unchanged. This ledger tracks the development branch, not the live release.

## A — baseline and inventory

Completed Git checkpoint and source inventory in cms-coverage.md, deployment configuration review and read-only provider discovery. Source preservation covers versioned files and media references only. Production database recovery and original media binary backups are not certified. Next step is additive schema verification in isolation.

## B–C — isolation and repositories

Added scoped TLS connection validation, runtime identity marker, session freshness policy, migrations 002 and 003, bootstrap and revision repositories. Applied 001–003 to a disposable local TLS MariaDB instance, imported and compared 32 baseline documents. Second run added zero. Before synthetic registration tests, dumped puaic_test into memory and restored into empty puaic_restore on loopback. Full row digests agreed across 20 tables. This exercises local recovery only. Production migration is disabled in the runner. Never reuse this lab dump for production. Local transaction and duplicate test passed.

## B–F — workspace, identity and publication

Implemented role-checked navigation, environment gate, site layout sharing, private content preview, version comparison, draft restoration, schedule checks, profiles, appointment activation, settings, menu and home ordering. Cloudinary delivery of the existing 14 images is preserved. Separate authenticated uploads are locked until a dedicated account is verified. Local CMS tests passed for hidden drafts, simultaneous publish conflicts, recycle and restore, stale sessions, protected owner and message privacy. Browser widths 320–1440 checked. The loading boundary moved after profile lookup to fix an observed HTTP 200 on a missing profile. Local dev now returns 404.

## G–J — staged implementation

Added event version history and drafts independent of published registration, attendance by reference, contact and membership forms, moderation, editorial collections and structured pages. Migration 004 and transaction tests passed on the local lab. Earlier Chrome event flow passed including CSV, Excel and review. Full regression still required after event changes. No page or data was migrated on production.

## K–M — in progress

Draft PR 6. Isolated preview-only server account, seven branch-scoped sensitive variables, TLS marker and 32 imported documents verified on TiDB Starter. Migrations 001–003 applied to puaic_cms_preview. Isolated SQL access succeeded. Management API permission was denied on recheck. Operator confirmed zero spending and disabled paid usage. Fresh Google session, final deployment and upload verification are pending.

## G extension — Live Event Spotlight

Migrations 004 and 005 applied on the isolated TLS lab and puaic_cms_preview. TiDB returned 32 verified documents and no seed changes. Added a separate event-state and registration clock, countdown, priority and pinning, controlled seat visibility, carousel, optional empty state, simulation, poster picker, unlimited and team units, paused, postponed and cancelled states, and opt-in waitlist storage. The server rechecks eligibility inside the reservation lock. Two local spotlight suites passed including all eight viewport widths, a skewed device clock, calendar boundaries, keyboard rotation, offline fallback, the final place, waitlist exclusion and release. Local screenshots are under test-results/spotlight. No cloud test events have been created. ## K–M — development delivery checkpoint

Branch feature/puaic-complete-cms. GitHub verification after pushing 60956ab showed PR 6 had been merged externally through 9b4d6bf only. The main tree at 4708fca matched that earlier checkpoint. Draft follow-up PR 7 contains the remaining development changes. No merge or production migration was performed by this implementation session. Checkpoints e5efd00 (inventory), 9b4d6bf (schema and identity), 8d2769e (CMS workflows), 145fe6a (Spotlight). The 145fe6a Vercel deployment reached READY and its deployment-specific /admin response contained the verified target banner and Google login. Branch alias requests timed out locally. User asked to skip further preview interaction and push the feature branch directly. No real Google sign-in verification is claimed.

Local lint, strict types, build, 7 unit tests, 3 security tests, SQL, workspace and CMS integration tests, both spotlight tests and 11 browser tests in each of dev and local production mode passed. Eight spotlight widths and synthetic desktop and mobile screenshots were checked. Runtime npm audit reported zero known issues. Added a paginated participant waitlist, reviewed the staged source and formatted the changed modules. See ADMIN-GUIDE-BN.md, cms-security-review.md and the incomplete-requirements register in cms-coverage.md.

Development delivery only. Preserve the gate on production. Resume at the open items in the coverage register, beginning with authentication freshness, restricted media verification, recovery and old-writer compatibility. Do not repeat the baseline import or provision a new instance.


## Simplified CMS navigation ? December 2026

Reused existing editors and publication APIs under Events, Committee and Website Content. Settings/help is secondary. Event recap editing is linked from the same event and binds to its slug. Gallery uses published gallery image blocks and published event recap image references with source deduplication and the existing Albums layout. Contact storage and submissions are unchanged. Committee movement changes only within-group order, with links to the existing person/photo editor. Website Content groups existing editors and the Contact Inbox. News records remain stored, but public routes, sitemap, menus and homepage sections are removed. Text formatting uses a constrained Markdown toolbar and React rendering with escaped HTML and safe links. Existing block formatting and revision history are retained.

No database migrations, production data changes or production deployment are part of this change. Authenticated TiDB workflows require separate isolated runtime verification if no local test database is available.


Verification for the simplified CMS: lint, strict types, production build, seven existing unit tests, three security tests and three targeted order/gallery/rich-text tests passed. Browser regression passed eleven unchanged cases in both development and local production. The legacy News expectation was updated to 404 and the affected crawl test rerun. Synthetic editor checks at 320, 390, 900 and 1440 pixels covered menus, keyboard movement, preserved role payloads and the formatting toolbar. Temporary editor test routes were removed. Actual cloud-authenticated Save/Publish, exports and Contact Inbox contents were not exercised again; existing storage and authorization paths are unchanged.


## Inline images and real TiDB registration verification

Added authenticated inline image selection to event poster, gallery and event recap fields, plus photo-draft saving on the correct person directly from Committee. Upload progress, processing and errors are visible. Saving while uploading is blocked, and current image references remain selected even outside the paginated media library. Existing image records and publication APIs are reused.

The existing isolated TiDB puaic_cms_preview identity was verified with TLS. A single QA event was created/published through admin, opened from public Events and given one dummy registration. Its reference and custom answer were verified in SQL, shown in Participants and found inside the downloaded Excel workbook. The event was archived and its one application retained. After correcting timing/locator assumptions in the test, verification resumed against that same saved registration. Synthetic Auth.js sessions were used only in isolated Preview, not a new Google OAuth login. Temporary Vercel test authorization was revoked.

Cloudinary authenticated uploads are not cloud-verified: no MEDIA_CLOUD, MEDIA_KEY, MEDIA_SECRET or MEDIA_SCOPE variables are configured in Vercel. The UI remains locked without that configuration; no successful provider upload is claimed. A separate restricted Preview Cloudinary account is required. Synthetic local editor tests verified progress/error behavior and record mapping at mobile/tablet/desktop widths. Image normalization/rejection tests passed. No production data, existing applications or media were changed.
