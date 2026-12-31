# Presidency University AI Club website

Follow explicit task instructions first. Review-only work never triggers a commit or push.

## Token and Usage Efficiency

- Start each task by reading AGENTS.md and PROGRESS.md, then check branch and working tree. Preserve others' work.
- Inspect only relevant files. Avoid full scans, unjustified rereads, unnecessary web searches, browser sessions and screenshots.
- Reuse components, utilities and architecture. Prefer targeted edits. Avoid unrelated changes, unnecessary dependencies, duplicate assets and dead code.
- Run targeted tests during development and essential checks before deployment. Do not repeat successful commands or tests unless relevant inputs changed.
- Keep plans, updates and reports concise. Use multiple agents only when explicitly requested.

## Task Continuity

- Resume from the last verified milestone in PROGRESS.md. Reconcile with Git and skip completed work.
- After meaningful milestones, replace stale details rather than append history. Prefer under 60 lines covering task, branch, completed changes, relevant files, successful checks, remaining work, blockers, latest commit and deployment status.

## Architecture and content

- Next.js App Router, strict TypeScript, npm with committed lockfile. Server-render public content in app/(site), use client components for interaction and retain next.config.ts redirects.
- Preserve assets/brand originals and logo colors/proportions. Crop only web wordmark whitespace. Use app/layout.css midnight, ice and electric blue tokens, local DM Sans and Space Grotesk, app/mobile.css, visible focus, keyboard controls, restrained motion and static Canvas fallback. Check 900px tablets.
- Retain lib/{content,people,events}.ts records until replaced by database services. Use UTC internally, Asia/Dhaka for display. Never invent facts, dates or people. Preserve Fardin Hasan Mayen's credit, historical documents and original photos. Archive portraits are not current members.
- Publish only confirmed media with alt text. Before major cleanup, inspect affected paths and checkpoint local work recoverably. Verify references, builds and legacy routes before removal.

## Project Protection

- Preserve production data, functionality, caching and performance optimizations. Never sacrifice correctness for token savings or weaken security.
- UI-only tasks must not change backend, TiDB, Cloudinary, authentication or APIs, or activate integrations or production data.
- Never expose, log, print or commit credentials or participant data. Keep private assets and personal records out of public/. Keep .env.example placeholder-only.
- Keep lib/demo.ts and original design studio development-only. Never persist design-preview input. Unconfigured production admin/submission routes return 404. No default passwords or client-side authorization.
- Require server-side Auth.js OAuth, admin allowlist, least privilege, CSRF protection, rate limits, audit logs, TLS TiDB transactions and versioned forms. Check capacity and uniqueness transactionally. Confirm only committed registrations. Separate membership and event eligibility. Protect exports against unauthorized access and CSV formula injection.
- Sign Cloudinary uploads server-side. Check permissions, type and size. Keep provider secrets server-side.

## Implementation and release

1. Review diffs, unused imports/dependencies, security boundaries and internal links. For application releases run npm run lint, npm run typecheck, npm test and npm run build.
2. Use local Chrome with npm run dev and npm run test:browser. Test npm start separately on another port with TEST_URL and PRODUCTION_CHECK=1. Check console, forms, image fallbacks, navigation and responsive visuals on mobile and desktop. Fix failures before publishing.
3. Unless instructed otherwise, commit and push verified implementation changes to the active development branch. Before each commit verify origin push URL https://github.com/puaic/website.git, the active GitHub account has push access, and both local user.email and effective author match the user-approved GitHub identity. Never change global Git config.
4. Stage only relevant files. Review git diff --cached, run git diff --cached --check and scan for secrets. Use conventional commits, verify resulting author and set upstream if needed. No force push, history rewrite, main merge or production deployment without explicit authorization.
5. Verify GitHub checks and existing Vercel deployments against the exact SHA. Avoid duplicate deployments. Fix and recheck failures, flag external blockers and never claim an unverified preview.
6. Report briefly in Bengali on changes, cleanup, checks, branch, commit, push, Vercel status, preview links and remaining work as applicable.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes Ã¢â‚¬â€ APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` Ã¢â‚¬â€ verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
