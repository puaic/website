# PUAIC progress

- Current task: Correct student membership verification and explain onboarding.
- Branch: fix/student-membership-verification from main e83ff789334090431a54169594b149f25716159b.
- Changes: accept verified @student.presidency.edu.bd Google identities for student self-check; keep Membership ID/QR public check separate. Update /verify, membership campaign form and admin member guidance. No database migration.
- Checks: lint, typecheck, 9 unit tests and build passed. Local production server /verify checked in Chrome at 1440px and 390px (HTTP 200, correct domain, application link, no overflow); /membership at 390px reports applications closed and shows onboarding guidance.
- Integration limit: no isolated test database is currently running; updated membership integration fixture is not executed. Real university Google login requires a student account and is not verified.
- Previous release: favicon PR #18 merged into main at e83ff78; Vercel Production READY.
- Remaining: review diff, commit/push branch, verify Vercel Preview, then seek separate production approval. Current production still has the old student-domain wording and check.
- Existing production data, CMS, media and admin access remain unchanged. Temporary local recovery lab cleanup remains blocked by execution policy; encrypted backup is retained outside repo.
