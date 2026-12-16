# Presidency University AI Club website

## Scope and architecture

- Follow explicit user instructions for the current task first. Review-only requests never trigger a commit or push.
- Use Next.js App Router, strict TypeScript and npm with the committed lockfile. The public layout lives in app/(site). Keep public content server-rendered and use client components for interaction. Preserve legacy redirects in next.config.ts.
- Keep the official source under assets/brand untouched. The web wordmark is cropped only for whitespace. Do not deform or recolor it. Use the midnight, ice blue and electric blue design tokens in app/layout.css, local DM Sans and Space Grotesk, and responsive rules in app/mobile.css. Maintain visible focus, keyboard controls, restrained motion and static Canvas fallback. Check tablet layouts around 900px.
- Keep records in lib/content.ts, lib/people.ts and lib/events.ts until the database service replaces them. Use UTC internally and Asia/Dhaka for display. Never invent achievements, dates or people. Preserve credit to Fardin Hasan Mayen, historical documents and original photography. Do not use archive portraits as the current roster.
- Only publish confirmed media with alt text. Never expose personal records or private assets via public/. Avoid duplicate assets, dependencies and dead code. Before major cleanup, inspect the tree and preserve local changes in a recoverable Git checkpoint. Verify references, builds and legacy routes before removing replaced files.

## Security and future stages

- Stage 1 is a UI preview. Keep lib/demo.ts and the admin workspace development-only. Production admin requests must return 404 until real authentication exists. Never persist preview input, show a false registration success, add a default password or use client-side authorization. Do not log, commit or print secrets or participant data. Keep .env.example placeholder-only.
- Stage 2 needs server-side Auth.js OAuth, an administrator allowlist, least-privilege roles, CSRF and rate limits, audit logs, TLS TiDB transactions and versioned form schemas. Verify the last seat and uniqueness inside a transaction. Require a committed record before confirmation. Protect exports and prevent CSV formula injection. Membership and event eligibility are separate.
- Stage 3 needs signed Cloudinary uploads with permission, file type and size checks. Keep provider secrets server-side. Do not silently activate integrations or production data during UI work.

## Required implementation workflow

1. Inspect the current branch, working tree and repository instructions first. Preserve other people's work. Review modified files, unused imports and dependencies, security boundaries and internal links.
2. Run npm run lint, npm run typecheck, npm test and npm run build. Run npm run dev and npm run test:browser with local Chrome. For production checks run npm start on a separate port and set TEST_URL and PRODUCTION_CHECK=1 for npm run test:browser. Inspect console errors, forms, image fallbacks, mobile and desktop navigation and responsive changes visually. Fix failures before publishing.
3. Unless the user specifies otherwise, automatically commit and push completed, verified implementation changes to the active development branch (currently improvement/puaic-refinement). Verify origin push URL is https://github.com/puaic/website.git, local user.email is puaic@pu.edu.bd, and the effective author matches before every commit. Never modify global Git configuration. Stage only relevant files, inspect git diff --cached and --check, scan for secrets and use meaningful conventional commit messages. Verify the resulting author. Set upstream if necessary. Never force push, overwrite history, merge into main or deploy production without explicit authorization.
4. Check GitHub status checks and deployment records against the exact commit. Use the existing Vercel integration. Avoid duplicate deployments. Fix and recheck application failures, report external configuration blockers and do not claim an unverified preview.
5. Finish in concise Bengali with changes, cleanup, checks, commit, branch, push, Vercel status, preview URLs and remaining work.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
