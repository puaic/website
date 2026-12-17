# CMS implementation ledger

Base 5992e38. Keep production unchanged. This ledger tracks the development branch, not the live release.

## A — baseline and inventory

Completed Git checkpoint and source inventory in cms-coverage.md, deployment configuration review and read-only provider discovery. Source preservation covers versioned files and media references only. Production database recovery and original media binary backups are not certified. Next step is additive schema verification in isolation.

## B–C — isolation and repositories

Added scoped TLS connection validation, runtime identity marker, session freshness policy, migrations 002 and 003, bootstrap and revision repositories. Applied 001–003 to a disposable local TLS MariaDB instance, imported and compared 32 baseline documents. Second run added zero. Before synthetic registration tests, dumped puaic_test into memory and restored into empty puaic_restore on loopback. Full row digests agreed across 20 tables. This exercises local recovery only. Production migration is disabled in the runner. Never reuse this lab dump for production. Local transaction and duplicate test passed.

## D–M — pending

Authentication and shell, repositories, media, people, committees, site settings, events, membership, editorial records, inbox, recovery, security tests, handover and preview are pending until recorded below.
