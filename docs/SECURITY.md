# Security and access

## Who can read or write

| Surface | Access boundary |
| --- | --- |
| Public site, RSS and sitemap | Tokenless server requests read the `published` Sanity perspective. Public article queries also require a slug and a publication time at or before the current time. |
| `/studio` | The embedded shell can be opened directly. Sanity signs members in and applies project roles to every data read and mutation. On Free, the single author uses Administrator, and Viewer is read-only. |
| `/preview/<slug>` | An active Next.js Draft Mode session and a server-side Sanity Viewer token authorize a separate uncached preview request. Public article routes always use the published client. |
| `POST /api/revalidate` | Sanity signs its webhook with a secret held by Sanity and the server. A valid delivery allows the endpoint to expire the publication cache. |

Manage membership in the Sanity project's access settings. Remove members who no longer need access. Review GitHub and Vercel access separately, especially accounts able to deploy code or read environment variables. [Sanity roles](https://www.sanity.io/pricing) · [Sanity authentication](https://www.sanity.io/docs/content-lake/http-auth)

## Public dataset and media

Treat every field on a published document as public, including fields that the website does not display. Sanity's public dataset API allows anonymous reads of published documents. The website's future-date check controls when an article appears on this site. Once published to Content Lake, a future-dated document can be retrieved through the public API. For an actual embargo, keep it in draft until release. [Sanity data access](https://www.sanity.io/docs/content-lake/keeping-your-data-safe) · [Content Lake perspectives](https://www.sanity.io/docs/content-lake/perspectives)

Uploaded assets have their own CDN URLs. Anyone who has an asset URL may be able to retrieve it while an article is still a draft or after it is unpublished. Review diagrams, screenshots, filenames and optional contact details before uploading. Crop or redact personal data, keys, customer information and private infrastructure details in the source image. Store private backups and source documents outside the public dataset. [Sanity asset visibility](https://www.sanity.io/docs/content-lake/keeping-your-data-safe)

## Environment variables and origins

- Use the server-only `SANITY_REVALIDATE_SECRET` for webhook authentication. Generate the value locally and put it in Sanity's webhook **Secret** field and the Vercel Production environment.
- Use a project-scoped **Viewer** token for optional `SANITY_API_READ_TOKEN`. Reserve write authority for the logged-in author in Studio. Ordinary public reads work without a token.
- The `NEXT_PUBLIC_` variables hold the site origin, Sanity project ID, dataset and API version. Next.js embeds these public settings during a build. Keep secrets in the unprefixed variables. Keep `.env.local` and dataset archives out of Git and CI artifacts. [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- Allow credentialed CORS for the exact Studio origins you own, normally `http://localhost:3000` and the production site's HTTPS origin. Inspect scheme, host and port. Server-to-server content reads and webhooks can operate without browser CORS entries. Grant any additional trusted test origin individually, then remove it when finished. [Sanity CORS](https://www.sanity.io/docs/content-lake/cors)

When rotating a Viewer token, create a replacement, set it on the server, deploy the changed environment, test Studio Preview, and revoke the old token. For a webhook secret, update both ends, deploy the server configuration and check a new signed delivery. Sanity's content remains available during rotation. If a credential is disclosed, revoke or rotate it at its issuer first and remove it from any logs, repository history and artifacts that captured it. [Sanity token rotation](https://www.sanity.io/docs/content-lake/http-auth) · [Vercel secret rotation](https://vercel.com/docs/environment-variables/rotating-secrets)

## Draft preview

The author's **Preview** tab opens a same-origin iframe. The Sanity plugin uses the signed-in member's client to create a temporary preview secret. `GET /api/draft-mode/enable` verifies the preview request before Next.js grants a Draft Mode cookie. The private article page checks that session before the server queries the `drafts` perspective. Draft reads use the Sanity origin, a server-only token and uncached responses. Failed authorization must never return the draft. [Sanity iframe pane](https://github.com/sanity-io/plugins/tree/main/plugins/sanity-plugin-iframe-pane) · [Sanity draft mode](https://www.sanity.io/docs/visual-editing/implementing-draft-mode)

Use the preview exit control to send `POST /api/draft-mode/disable` and leave Draft Mode. Treat the temporary activation URL and session cookie as credentials. Share the public `/blogs/<slug>` URL on LinkedIn. For a reused Sanity dataset, check other Studio or Presentation deployments and disable any previously enabled shared preview links. [Sanity shared preview access](https://www.sanity.io/docs/user-guides/preview-and-page-building)

## Revalidation and rendering

Sanity computes the webhook signature from the raw request body. The handler uses the official verification utility with the configured secret and handles only article, category, tag and author notifications. Its invalidation target is the server-defined `engineering-publication` tag. A signed notification expires cached reads, including missing and deleted article lookups. Check delivery status and time in webhook logs. Keep token values, activation URLs and request secrets out of diagnostic messages. [Webhook validation](https://www.sanity.io/docs/nextjs/validating-sanity-webhooks-nextjs) · [Next.js revalidation](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)

Article data is rendered as structured Portable Text. Links are checked for safe schemes, code is displayed as text, and rich objects have explicit renderers. The image optimizer's remote route is scoped to the configured Sanity image project and dataset. Browser headers restrict embedding to the same origin, disable MIME sniffing, and limit object embeds and sensitive browser capabilities. Same-origin embedding lets Studio frame its own previews. Studio, API and preview paths use indexing restrictions alongside their underlying access controls.

## Verify after connecting accounts

The lockfile pins patched transitive dependencies of the Sanity CLI and its build tooling. The overrides cover the archive library, command-line glob matching, the module federation WebSocket library and Vercel's CLI file parsers. When upgrading Sanity, review these constraints, run the schema validator and publishing tests, and recheck `npm audit --omit=dev`.

1. Open a new private browser session, visit the clean preview path for a known draft, and check that its title and body are absent. Repeat for the public article URL, article listing, sitemap and feed.
2. In the private window, visit `/studio` and confirm Sanity requires a member session before exposing editing tools. In the author's window, preview the same draft, exit preview, and confirm the protected view now denies access.
3. Send an unsigned POST to the configured revalidation endpoint. It should reject the request. Compare that response with the successful signed delivery from a deliberate, published content edit.
4. In a production page response, inspect canonical metadata, indexing directives and headers. For a draft response, also confirm private, no-store cache behavior. Use the full publish, update and withdrawal checks before sharing the site. [Live acceptance checks](./DEPLOYMENT.md#5-confirm-the-live-workflow)
