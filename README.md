# BitAxiom

Prasad Mhaskar's technical publication about backend engineering, distributed systems and AI-powered applications. Readers can discover articles by topic, search the archive, read highlighted code and share a canonical article URL on LinkedIn. The author writes, previews, publishes, updates and withdraws articles in the embedded Sanity Studio. Editorial changes flow through Sanity and the Next.js cache independently of code deployments.

## Run locally

Install Node.js 24 and npm. From a fresh checkout, use the following commands. On an existing checkout, keep your current `.env.local`.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open [BitAxiom](http://localhost:3000) or [Sanity Studio](http://localhost:3000/studio). The example selects local fixtures. The Studio route explains how to connect a project until you select Sanity. The local edition contains 14 published sample articles plus draft and future-dated test records. It never writes to Content Lake.

To exercise an optimized local fixture build, use the following commands from the same checkout. These environment settings are for the local shell.

```sh
export CONTENT_MODE=fixtures
export ALLOW_FIXTURE_BUILD=1
export NEXT_PUBLIC_SITE_URL=http://localhost:3000
npm run build
npm start
```

## Architecture

```mermaid
flowchart LR
  reader["Reader"] --> publicSite["Next.js public pages"]
  editor["Author"] --> studio["Embedded Sanity Studio"]
  studio -->|Authenticated edits| lake[("Sanity Content Lake")]
  publicSite -->|Tagged GROQ reads| lake
  lake -->|Signed content event| hook["Revalidation route"]
  hook -->|Expire content tag| publicSite
  git["GitHub production branch"] -->|Code changes| vercel["Vercel"]
  vercel -->|Hosts| publicSite
  vercel -->|Hosts| studio
```

Server Components render the publication. Sanity manages content, media, editorial login and drafts. GROQ projections keep article bodies out of listing responses. A signed webhook refreshes published content, with a five-minute fallback. The draft Preview tab uses a separate authenticated, uncached route. [Architecture details](./docs/ARCHITECTURE.md)

## Stack and files

Next.js 16 App Router, React 19 and JavaScript run on Node 24. Tailwind CSS 4, locally hosted Geist and Instrument Serif fonts, Lucide React and original WebP artwork provide the presentation. Sanity Studio, next-sanity, the image URL builder and Portable Text supply the CMS integration. Shiki renders code on the server. Vercel Web Analytics loads on production Vercel deployments. npm pins the complete dependency tree in `package-lock.json`.

| Path | Responsibility |
| --- | --- |
| `app/(public)/` | Homepage, archive, article and taxonomy routes, about, projects, draft preview and publication styles |
| `app/studio/[[...tool]]/` | Embedded authoring application |
| `app/api/` | Signed webhook and draft-session endpoints |
| `app/sitemap.js`, `app/robots.js`, `app/feed.xml/`, `app/publication-image/` | Search indexing, RSS and social fallback |
| `components/blog/`, `components/portable-text/` | Article discovery, reading, sharing and accessible rich content |
| `sanity.config.js`, `sanity/desk.js`, `sanity/schemas/` | Studio, editorial lists, document types, validation and rich objects |
| `sanity/lib/` | Public and draft clients, GROQ, content access and images |
| `config/`, `lib/` | Branding, project links, environment validation, URL safety, reading metrics and metadata |
| `fixtures/`, `tests/` | Local documents, GROQ checks and browser tests |
| `.github/workflows/checks.yml` | Reproducible CI using fixtures |

Edit the publication name, description, canonical production URL, profile links and DocMind links in `config/site.js`. The About page uses `docMindChatUrl` for the personal assistant. Project descriptions, technologies, repository links and related article tags live in `config/projects.js`. The published author document can supply the biography, portrait, LinkedIn, GitHub, website and public email.

## Environment

| Variable | Value and purpose |
| --- | --- |
| `CONTENT_MODE` | `fixtures` for this local edition, `sanity` for connected development and deployment |
| `NEXT_PUBLIC_SITE_URL` | Defaults to `http://localhost:3000` in development and `https://bitaxiom.vercel.app` in production builds. Set it explicitly for local fixture builds or a different canonical origin. |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Your real Sanity project ID in connected mode |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` by default. The public frontend expects a public dataset. |
| `NEXT_PUBLIC_SANITY_API_VERSION` | `2025-02-19`, a fixed API date |
| `SANITY_REVALIDATE_SECRET` | A server-side random secret matching the Sanity webhook's Secret field |
| `SANITY_API_READ_TOKEN` | Optional server-side Viewer token used by authenticated draft previews |
| `ALLOW_FIXTURE_BUILD` | `1` only for local/CI production-mode fixture tests. Leave unset on Vercel. |

## Connect Sanity and publish

1. Create or choose a Sanity Free project and public `production` dataset. Add the exact local and production origins to credentialed CORS. Set the project ID and switch to `CONTENT_MODE=sanity`. To enable preview, create a project-scoped Viewer token.
2. Open `/studio`, sign in as an authorized project member and publish your author profile with slug `prasad-mhaskar`. Create the categories and tags you intend to use.
3. Create an article, generate a stable slug, describe it and set its author, category and publication date. Paste prose by section. Use Studio's insert menu for Java/SQL code, images, tables and callouts. Add alt text and review the Preview tab.
4. Publish, open `/blogs/<slug>` in a signed-out browser and share the canonical link. To revise, edit the draft and publish again. The document actions include Unpublish and Delete. [Writing, publication, editing and backups](./docs/CONTENT_PUBLISHING.md)

## GitHub, Vercel and the webhook

Import the reviewed repository into your Vercel Hobby account as a Next.js project. Select Node 24 and set the production variables above. Use `npm ci` to install and `npm run build` to build. Set the production branch to `main`. Enable Web Analytics in the project dashboard if desired. In Sanity, configure a signed POST webhook to the production origin's `/api/revalidate` for create, update and delete events on published articles, authors, categories and tags. The guide includes the exact deletion-aware filter and projection, plus account-side verification steps. [Deployment guide](./docs/DEPLOYMENT.md)

## Automated checks

```sh
npm run lint
npm test
npm run build
npx playwright install --with-deps --only-shell chromium
npm run test:browser
npm run test:publishing
npm audit --omit=dev
```

For the local build, use the fixture environment described above or valid live CMS configuration. The browser suite starts its own production server at `127.0.0.1:3100` using a local test-only webhook key. It checks mobile, tablet and desktop layouts, light/dark accessibility, reduced motion, keyboard navigation, filtering, pagination, clipboard interactions, metadata, sitemap links, missing pages and signature handling. For offline schema verification, run `NEXT_PUBLIC_SANITY_PROJECT_ID=localcheck npx --no-install sanity schemas validate`. The inert identifier is solely for CLI schema compilation. The suite never uploads documents.

For a repeatable Lighthouse measurement, start the optimized local website and run `npm run audit:page -- http://localhost:3000 --only-categories=performance,accessibility,best-practices,seo` with a local Chrome installation. Run again on your deployed domain for production results. Fixtures intentionally disable indexing.

The publishing integration test builds a separate production application into `.next-cms-test/` and runs it on loopback port 3110. The real Sanity SDK, Next data cache, Draft Mode and signature verifier run against a simulated Content Lake transport. It checks that changes reach pages and feeds after signed notifications, a cached 404 becomes a published page, edits stay private until publication, and renamed or withdrawn URLs return 404. Live member sign-in, Sanity webhook delivery and Vercel deployment have a separate account-side acceptance procedure.

## Local verification on December 2, 2026

The production build succeeded on Node 24.22.1. ESLint completed with zero warnings or errors. All 15 utility and GROQ tests, all 13 Chromium tests, and all five publishing integration scenarios passed. The Studio schema validator reported zero errors and warnings. The production dependency audit (`npm audit --omit=dev`) reported zero known vulnerabilities.

The publishing tests used the actual Next.js cache, Sanity SDK, signed webhook and draft-session handlers with a simulated Content Lake. They verified the connected Studio shell, a cached 404 becoming a published article, edits and reference changes, private draft preview and exit, slug changes, and withdrawal. The browser tests checked 360, 390, 768, 1024 and 1440 px layouts and found no horizontal overflow, missing images or browser errors on the sampled pages.

| Page | Mobile performance | Accessibility | Best practices | SEO in fixture mode | SEO with indexing enabled |
| --- | ---: | ---: | ---: | ---: | ---: |
| Homepage | 97 | 100 | 100 | 69 | 100 |
| Kafka outbox article | 98 | 100 | 100 | 69 | 100 |

These are Lighthouse 13.6.0 lab measurements on loopback. Each fixture page had zero measured layout shift. The fixture site's intentional crawl restriction was its only failed SEO check. The separate SEO runs used the indexable production configuration and a simulated CMS. Real Sanity membership, external webhook delivery, GitHub Actions, a Vercel deployment, analytics collection and LinkedIn's crawler still require the owner's account-side checks.

## Troubleshooting and recovery

| Symptom | Check |
| --- | --- |
| Missing configuration during startup | Use the example locally. For a real build, set both a valid Sanity project ID and an explicit canonical HTTPS origin. |
| Studio displays setup instructions or login fails | Switch to `sanity`, restart and check dataset, exact CORS origin and project membership. |
| A new article is missing | Check native Publish state, slug, publication datetime and webhook delivery. A future date waits for its time and a cache refresh. |
| Published changes linger | Check the webhook's signature secret, Create/Update/Delete configuration and delivery logs. Reload the page. |
| Draft preview is unavailable | Check the server-only Viewer token, Studio membership and the author's Preview tab. Open the pane again to renew its temporary URL. |
| A link preview is old | Confirm the canonical URL and social image in page metadata, then request a refresh in LinkedIn Post Inspector. |
| Content needs recovery | Export the dataset, including assets, with the authenticated Sanity CLI. Rehearse a restore on a separate empty dataset. |

[Full deployment troubleshooting](./docs/DEPLOYMENT.md#troubleshooting) · [Content backup and export](./docs/CONTENT_PUBLISHING.md#export-and-restore-a-backup) · [Security and access](./docs/SECURITY.md)
