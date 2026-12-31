# PUAIC progress

- Task: Show the supplied PUAIC icon only while the homepage loads.
- Branch: feat/logo-loader, PR #21. Production currently c63e93a.
- Completed: homepage Suspense fallback uses /icon.png, appears after 220 ms, spins unless reduced motion is requested. Other page navigation uses the existing progress bar.
- Files: app/(site)/page.tsx, app/globals.css, tests/feedback.spec.ts. The earlier global logo change in this branch has been removed.
- Checks: lint, typecheck, nine unit tests and build passed. Chrome feedback test passed against dev and production servers. Home fallback present in streamed HTML at 390, 900 and 1440 px with no overflow. /verify has no home fallback.
- Remaining: push revised PR #21, verify checks and production deployment. No backend or data changes.
