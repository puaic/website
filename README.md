# PUAIC

Presidency University AI Club runs on the Next.js App Router with TypeScript. Public archives, profiles and Cloudinary portraits work without credentials. See [event operations](docs/event-operations.md) for the isolated TiDB setup, Google sign-in and Vercel configuration.

## Local preview

Use Node 24 or 26 and npm. Run `npm ci`, then `npm run dev`. Open http://127.0.0.1:3000.

- Public pages include /people, /events, /events/titanic, /projects and /membership.
- The local fictional event lives at /events/demo-workshop. Its /register preview validates in memory only. Use invented values. The /confirmation route never confirms a submission.
- With no server configuration, development uses the in-memory design studio. Production returns 404 for administration and submission routes until configured. The fictional workshop is always development-only. The authenticated workspace at /admin uses only database records.
- Maintain published profiles and appointments in lib/people.ts. Use stable IDs and unique slugs, adding a suffix for namesakes. Link projects by personId in lib/content.ts, which also holds gallery albums. Keep each field ID stable across versioned forms.
- Add approved Cloudinary portraits in lib/cloudinary.ts under the matching member ID. Use the exact versioned path and check the 4:5 crop against the original. Omit the entry for initials. The portrait loader serves responsive images directly from the club account without credentials. The built-in optimizer only accepts local files. Do not publish old portraits without committee approval.
- Original logo in assets/brand. Optimized wordmark in public/brand. The 1912 RMS Titanic photograph comes from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:RMS_Titanic_3.jpg). It illustrates the historical dataset, not a club event.

## Verification

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. With the development server running, run `npm run test:browser`. Chrome is the default. To use Playwright Chromium, install it with `npx playwright install chromium` and set BROWSER_CHANNEL=chromium.

For production checks use `npm start -- -p 3011` and run the browser suite with TEST_URL=http://localhost:3011 and PRODUCTION_CHECK=1. Tests cover legacy redirects, events, accessibility interactions, responsive layouts and production boundaries.

## Hosting

Use the existing GitHub integration, project root ./, Next.js framework, Node 24.x or 26.x, npm ci and npm run build. Leave Output Directory automatic. vercel.json selects Next.js and clears static output overrides. Keep main as production. Development branch pushes should create previews only. Canonical links and downloadable QR codes use https://puaic-website.vercel.app. No environment variables are needed for the UI preview.

The constitution gives 2026 as the establishment year. Treat earlier website records as an activity archive only. Legacy recruitment notices are retained in archive/documents, outside the public site. Do not treat them as current application instructions.
