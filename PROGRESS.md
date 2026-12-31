# PUAIC progress

- Task: Remove only the homepage logo loading animation and its empty loading panel.
- Branch: fix/remove-home-loader, based on origin/main 2aa34cc1f40ebf666b1326df55c99f6617bcb6a6.
- Changed: app/(site)/page.tsx no longer wraps Home content in a loading fallback; app/globals.css removes the loader styles; tests/feedback.spec.ts asserts its absence. Other route progress remains unchanged.
- Checks passed: lint, typecheck, nine unit tests, build, six dev browser tests, two production-server browser tests. Chrome at 390 and 1440 px shows the Home hero without loader, overflow or console errors.
- Remaining: review staged diff, commit and push feature branch, verify GitHub/Vercel checks. No backend, data or production deployment changes.
- Separate photo gloss PR #22 remains independent: https://github.com/puaic/website/pull/22.
