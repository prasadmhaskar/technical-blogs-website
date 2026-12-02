# How the publication works

## Page delivery

The single Next.js application serves public pages, metadata routes, webhook handlers and the embedded Studio. The public route group's layout owns its fonts, publication styles, navigation and analytics. The Studio route renders the official `NextStudio` component with its own configuration. Visitor interactions load small client components for navigation, theme choice, reading tools and sharing. Article text, syntax highlighting, project content and search results render on the server.

The homepage fetches featured articles, recent articles and topic counts concurrently. It leads with up to three editorial picks, using recent articles when no picks exist. Latest Articles shows up to five other stories, and Browse by Topic lists categories with published articles. The Projects and About pages remain available with an empty dataset. A CMS failure reaches the error boundary. Choose the author record's `prasad-mhaskar` slug to populate the shared profile and social links.

## Content model

| Document | Relationships and use |
| --- | --- |
| Article | A slug identifies its public URL. References connect the author, category, tags and inline article links. Publishing date controls eligibility. Editorial update date describes a substantive revision. SEO and image fields are optional. |
| Category | A named topic with a slug, description and optional display order and icon. Public counts use the same publication predicate as the archive. |
| Tag | A named cross-cutting subject with a slug and optional description. Project pages can select related notes by tag. |
| Author | The publicly shareable biography, portrait and configured links. Studio and the server's public client use the same content model. |

The body is a Portable Text array. A single pass generates heading IDs for H2–H4, handling duplicate titles and Unicode. The renderer consumes that map and the outline uses its H2/H3 subset. The code renderer feeds selected grammars to Shiki on the server and emits escaped React text nodes with per-theme colors. A browser button receives plain code for the clipboard.

## Reading published content

The query module composes fixed GROQ fragments. The repository supplies slugs, a literal search string, tag IDs, offsets and page bounds as parameters. Sort options select one of two fixed queries. Each summary returns reading metrics computed in Content Lake along with card fields. The reading estimate uses about 1,100 prose characters or 14 code lines per minute. Detail queries fetch the body and resolve inline references. Related articles gain two points for a category match and one per shared tag, then sort by publication date.

`CONTENT_MODE=sanity` uses `perspective: "published"` without a token and `useCdn: false`. Every public article selection requires a slug and a publication timestamp at or before the current time. Explicit guards also omit draft and release-version document IDs. `CONTENT_MODE=fixtures` uses `groq-js` to evaluate the same queries on a local document array. This mode requires a loopback origin and is rejected on Vercel.

## Freshness and deletion

Public fetches use Next's data cache for 300 seconds and carry the `engineering-publication` tag. Static public routes and metadata routes also have a five-minute revalidation interval. Individual article routes are generated on demand. A new slug can be read immediately after publication. Search results render per request with cached content reads.

The webhook verifies the raw signed body, waits for Content Lake consistency using the official utility, accepts a fixed set of document types, then expires the tag using `revalidateTag(tag, { expire: 0 })`. All cached queries for the old slug, new slug, references, sitemap and feed can refresh together. Repeated delivery is safe. After a time-based expiration, Next can serve a stale response while refreshing in the background. An already-open reader's tab updates on navigation or reload. Future-dated documents become eligible after their time arrives and a cache refresh occurs. [Next.js data revalidation](https://nextjs.org/docs/app/api-reference/functions/revalidateTag) · [Sanity webhooks](https://www.sanity.io/docs/nextjs/validating-sanity-webhooks-nextjs)

## Drafts and images

The article Preview pane runs in an authenticated Sanity Studio. Its temporary member-created secret is validated server-side before enabling Next Draft Mode. Only the dedicated private preview route queries the draft perspective. Images are resized through Sanity and optimized with Next Image. Local fixture illustrations and fonts ship with the project. A generated publication image supplies the social fallback. The security guide covers public asset visibility. [Security and access](./SECURITY.md)

## Boundaries and verification

No external accounts are provisioned by application startup, CI or fixtures. The automated suite exercises content queries, local public routes, image loading, article interactions, responsive layout, metadata and signed requests. Production credentials, Sanity member sign-in, actual webhook delivery, Vercel edge caching and analytics require the acceptance checks in the deployment guide. [Deployment and verification](./DEPLOYMENT.md)
