# PUAIC progress

- Task: Membership management and public verification on feature/member-verification.
- Pushed 2ade211 with migration 006, transactional approval, private directory, CSV import and export, QR cards, /verify and university self-check.
- Local TLS lab passed concurrency, duplicates, authorization, CSV, card and status tests. Lint, typecheck, unit tests and build passed. Chrome checks passed at mobile, tablet and desktop widths.
- PR #17 is open. Vercel Preview is blocked because commit author golammonayem lacks Vercel team project access. The puaic Hobby account cannot build this author's commit. A CLI deployment attempt returned the same TEAM_ACCESS_REQUIRED result.
- Preview TiDB scope was verified. Migration 006 and restricted grants are still pending there. No production migration or data change.
- Vercel link created local .vercel metadata and .env.local. Keep both ignored. Do not commit credentials.
- Next: resolve Vercel access without paid changes, apply Preview migration with separate authorized credentials, verify real Google login and database-backed flow, then seek production approval.
