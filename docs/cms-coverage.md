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

The implementation ledger records functional coverage and gaps. No production migration is authorized.
