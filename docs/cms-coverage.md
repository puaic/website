# PUAIC content and access inventory

Reference tree 5992e38, local branch checkpoint/pre-cms-20261217. This Git reference includes every versioned page, original asset, historical document and approved delivery path. It does not contain TiDB data or the remote image binaries.

| Public surface | Baseline source | Editing boundary |
|---|---|---|
| /, shared layout, navigation, footer | app/(site)/page.tsx, layout.tsx, Interactive, Sections, Sculpture and network | structured home and site settings. Keep scripts, canvas and brand assets in code |
| /about, /history, /credits | Club, lib/content and historical files | editable introductions and blocks. Preserve primary sources and Fardin Hasan Mayen credit |
| /people, /people/[slug], home roster, sitemap and sharing | lib/people, Directory, ProfileActions, Monogram, lib/cloudinary | separate identities, committee assignments, permanent routes, approved portraits. 17 profiles, 14 portraits, three monograms |
| /events and detail, register and confirmation | lib/events, lib/public-event, server/store, EventTools, Registration | keep historical sources. Live event rows, versioned forms and seat counts remain authoritative |
| /projects, /research, /news, /gallery | lib/content, Club, Sections, Albums | published editorial records, album photos and article pages |
| /membership, /contact | Club and lib/content | campaigns and messages separate from event participants |
| /admin and /api/admin | Workspace, Operations, policy, export, security | verified Google identity and database role. Studio and demo data are local only |
| /api/auth, /api/register | Auth.js callback, same-origin check, rate limiter and transactional reservation | never render authentication or private responses from public caches |
| robots, sitemap, legacy HTML URLs, metadata | app/robots, sitemap, page metadata, next.config | public records only. No admin URLs in menus |

## Configuration review, 17 December 2026

The private GitHub repository uses main. PRs 4 and 5 were merged before this work. The main branch API reported no branch protection. Restrict direct pushes and require review before release. Vercel is linked to puaic/website. Six sensitive variables target Production and six target only the former event preview branch. No shared Preview secrets or management keys were listed. Do not copy the production configuration. The TiDB Starter inventory is accessible. No Production queries, migrations, backups or test submissions are part of this audit. Cloudinary returned 14 versioned image URLs under puaic/. Management access, restore retention and separate upload credentials are not inferred from delivery access. No provider-side changes or billing changes were made during the audit.

No production migration is authorized.

## Remaining requirements by master section

Unlisted verification must never be inferred from a working screen. This register tracks the remaining scope against sections 01–33 and the supplementary prompts.

| Sections | Implemented boundary | Incomplete or unverified |
|---|---|---|
| 01–05 | Source checkpoint, audit, additive schema, dry run, idempotent baseline, restricted SQL login | Live backup and isolated restore, final rollback rehearsal, full static history import and production transition |
| 06–07 | Responsive menu, event metrics, content search, role gates, Bengali help | Cross-module search, charts, unified statistics, date ranges, quick-create and profile menus, consistent dirty-form prompts, mobile drawer refinements |
| 08–09 | Editable identities, profiles, stable aliases, QR, assignments, committee activation and archive | Additional profile fields, covers, Scholar and arbitrary verified links, free-form group creation, term dates, bulk transfer and optional archive toggle. Assignments require a separate committee edit |
| 10 | Existing portraits, usage list, authenticated image upload code, deduplication, focal point | Independent Cloudinary account and upload verification, atomic global daily quota, progress and drag-drop, folder management, crop and rotate UI, tags, full library search, asset cleanup and binary recovery |
| 11–12 | Hero text and actions, section order, introductions and blocks | Full structured objectives, historical timeline and documents, contacts in static sections, partner and statistics controls, neural intensity and hero background |
| 13–15 | Event and form history, private drafts, scheduling, seat rules, waitlist, manual attendance and filtered downloads | Event duplication, automatic publication scheduling, event recycle bin, private online credential delivery, structured speaker, sponsor, agenda, certificate and attachment fields, file inputs, branching, complete team roster and cross-member validation, waitlist promotion, registration editing, bulk operations, attendance scan and reversal. Cancellation releases the seat via rejected status |
| 16–21 | Membership campaigns and questions, review, IDs, private notes, contact inbox, news, projects, research, galleries and detail pages | Promotion workflow, advanced applicant search and exports, gallery lightbox integration for new records, captions and filters, author and team relationships, specialized research metadata and search, attachments, notices targeting, contact workflow and real email provider |
| 22–23 | Safe settings, maintenance, More menu, footer links, text, lists, FAQ, links and pictures | Full SEO, social links, colors and design resets, menus outside allowed routes, document and advanced grid blocks |
| 24–27 | Audited event exports, three roles, primary owner protection, soft deletion and revision restore for CMS documents | Report center and other datasets, finer roles and event-scoped delegation, role onboarding beyond operator allowlist, deletion attribution UI, protected permanent deletion, encrypted portable content backup, restore dry run and production disaster recovery |
| 28–33 | Server-side safeguards, local tests, documentation, draft PR | Review retention and legal copy, extended load and accessibility checks, real Google reauthentication, complete visual baseline comparison and operator-led release review |
| Spotlight 01–12 | Hero indicator, countdown, event priority, keyboard and touch carousel, seat policy, poster selection and simulation | Real poster upload, browser suspension and mobile swipe verification, precise nested viewport simulation, cross-device immediate refresh and persistent shared caching. Polling uses visible-tab intervals and in-flight deduplication. No production data was used |
| Production override | Read-only production boundary, authorized configuration metadata audit, isolated local and preview account verification | Original-media and production backups, rollback compatibility for older writers, external identity and upload verification, full command-level grants audit and human release approval remain gates |
