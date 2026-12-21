# Event operations

## First setup

Use the existing **puaic-db** MySQL-compatible Starter instance in PUAIC's Org, AWS Singapore. Keep the monthly spending limit at zero. The setup command creates schemas and database users only. It never provisions a cluster, changes a spending limit or adds a payment method.

1. Run `npm ci` with Node 24 or 26. On a trusted machine, keep the bootstrap settings in a private, ignored `.env.migration.local` file. A database administrator can use the connection information in the TiDB console. The Windows CLI is optional for these steps. Never put the migration password in a command argument, chat, build log or Vercel.
2. Set `MIGRATION_SCOPE` to `preview` first and `BOOTSTRAP_ADMIN` to `puaic@pu.edu.bd`. Set `MIGRATION_URL` to a MySQL URI with a prefixed migration username, URL-encoded password, TiDB host, port and the matching schema below. Omit connection query parameters. The runner verifies both the TLS chain and hostname and needs access to the Starter instance’s default `test` schema, DDL, user creation and scoped grants.
3. Run `npm run db:setup` once per environment. This applies numbered SQL migrations, seeds the designated owner and creates a restricted runtime account. The script stores the runtime URL and a random Auth.js secret in an ignored local file for the selected schema. Move a backup into an approved vault and restrict local file access. Reruns reuse the account and never reset passwords. On an existing username conflict, verify ownership and privileges in TiDB before proceeding. Use `npm run db:migrate` for subsequent migrations. Run migrations serially, preserve migration checksums, and recover interrupted DDL by rerunning the idempotent migration. Use a new numbered migration for changes.
4. Register a Google OAuth **Web application** client for each environment. Add the exact authorized redirect URI from the table. Set `AUTH_URL` to that origin without a trailing slash or callback path. Supply the corresponding `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` privately in the bootstrap file.
5. With an authenticated Vercel CLI for the PUAIC team, run `npm run vercel:configure`. On Windows, set `VERCEL_EXECUTABLE` to the full path of the official native CLI executable if needed. The script adds six sensitive variables via stdin to the existing puaic-website project. Preview is scoped to feature/tidb-event-admin. It stops on conflicts and does not overwrite values. Resolve any existing keys in Vercel, then add missing keys from the list below. Use the existing Git integration for the next preview. Configuration changes apply to new deployments only.
6. Verify the Google account can sign in at /admin on the configured domain. Check a non-allowlisted account, a draft, published registration, a final-seat race, download permissions and logout with synthetic entries in Preview. Keep Production isolated. Do not merge until review is complete.

| Environment | Schema | Runtime username suffix | Google redirect URI |
| --- | --- | --- | --- |
| Preview | puaic_preview | .puaic_prev_app | https://puaic-website-git-feature-tidb-event-admin-puaic.vercel.app/api/auth/callback/google |
| Production | puaic | .puaic_app | https://puaic-website.vercel.app/api/auth/callback/google |

The six server variables are `DATABASE_URL`, `AUTH_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` and `ADMIN_EMAILS`. Use separate secrets and users. Do not set public prefixes. Never grant preview deployments access to the production database. When changing the branch or domain, update the configuration guard and Google redirect URI together.

## Access and data handling

- Setup verifies the runtime password before granting access. It tests a zero-row status update because TiDB Starter 8.5.3 accepts column grants but rejects their use. Only on error 8121 does it grant table-level UPDATE on the selected schema's registrations table. The application only changes status. Reassess this grant after a TiDB upgrade.
- An owner must both allowlist the verified Google address and create an enabled admin_users row. Disable that row immediately to revoke workspace access. Owners can edit, review and export. Editors manage events. Reviewers can search and decide submissions. No public signup exists.
- The editor keeps event URLs stable. All displayed schedule inputs are in Dhaka time. Every save snapshots the form. A stale form must be refreshed before submission.
- A pending submission reserves a place until rejection. Approval retains that place. Rejections are final and do not release the unique email or student ID for reuse. A reference acknowledges a committed submission only. No email is sent. Membership is separate.
- Data access, reviews, edits, sign-ins and exports are audited without logging participant answers. Exports use the current applied filters, with up to 500 records per batch. Keep downloaded files private. Archive after review and follow the university's retention policy. Archiving does not delete records.
- Keep the app on the canonical deployment domain for sign-in and writes. Cross-origin writes fail closed. Vercel supplies the trusted client address for the shared rate limiter.

## Tests

Run `npm test`, `npm run test:security`, lint, typecheck and build. For the baseline browser tests, use servers without database or OAuth settings as described in the README.

Use a disposable local MySQL-compatible server with verified TLS for integration checks. Set the localhost schema to `puaic_test` and provide `DB_CA_FILE` if its CA is private. Set `MIGRATION_SCOPE=development`, use that schema in the migration URI and seed `operator@example.invalid` as the test owner. Run the migration. In ignored `.env.test.local`, supply the test database URL, CA path, test-only Auth.js credentials, a unique random session secret, `ADMIN_EMAILS=operator@example.invalid` and `AUTH_URL=http://127.0.0.1:3015`. Start the application with that same environment on loopback port 3015.

Run `npm run test:db` and `npm run test:workspace`. These tests create synthetic records. The browser checks the Google redirect without sending credentials and uses isolated Auth.js test cookies for the protected workflow. Real Google consent, callback and cloud permissions require separate verification.


## Direct image selection and isolated flow verification

Event poster, gallery and recap image fields now include the existing authenticated media upload endpoint. A successful response selects the saved /api/media reference, without publishing automatically. Image blocks in a published event recap use that same reference in the event and public Gallery. The committee editor can save a photo draft on the selected person; its name, biography and other fields are preserved. Preview/publish the person to release that photo.

The website runtime reads MEDIA_CLOUD, MEDIA_KEY, MEDIA_SECRET and MEDIA_SCOPE (not the reserved CLOUDINARY_* example names) for authenticated uploads. Configure these independently on each environment. Preview/development require a separate restricted Cloudinary account, and MEDIA_SCOPE must match the verified server environment. Never copy production media credentials into Preview. Existing public Cloudinary image delivery is unchanged. No media credentials were added in this change.

Tests/cloud-registration.integration.ts refuses production and connects only to puaic_cms_preview with its scoped runtime user and verified TLS. It uses an explicitly authorized synthetic test session, creates or reuses only a qa-flow UUID fixture, submits a dummy registration, checks its SQL answers and Excel contents, and archives the fixture while retaining applications. It does not test a new Google OAuth login. Protected Preview automation authorization, if supplied, is scoped in browser requests to the exact Preview origin and must be revoked after the run. Do not run it automatically as part of production checks.
