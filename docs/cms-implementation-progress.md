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

Draft PR 6. Isolated preview-only server account, seven branch-scoped sensitive variables, TLS marker and 32 imported documents verified on TiDB Starter. Migrations 001–003 applied to puaic_cms_preview. Isolated SQL access succeeded. Management API permission was denied on recheck. Operator confirmed zero spending and disabled paid usage. Fresh Google session, final deployment and upload verification are pending. Next work includes the requested Live Event Spotlight, migration 004 on Preview, security review, coverage gap register, Bengali guide and final regression.
