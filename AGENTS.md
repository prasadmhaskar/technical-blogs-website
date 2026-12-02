# Working on Engineering Notes

- Use Node 24, npm, JavaScript and the App Router. Commit the lockfile with package changes.
- Public UI belongs in `app/(public)`. Keep Studio imports within its own route and configuration. Centralize publication identity and project records in `config/`.
- Change Studio schemas and Portable Text renderers together. Preserve existing published slugs, block types and references. Register each new rich object in both the editing and rendering paths.
- Keep public GROQ in `sanity/lib/queries.js`. Parameterize user input, project summary fields for listings, use the published perspective and apply the publication-time cutoff. Public reads carry the shared content tag and five-minute fallback.
- Draft reads require the authenticated preview route, a server-only Viewer token and no-store. Keep local sample content in `fixtures/`. Never seed a dataset as part of a build.
- For changes to reading or publishing, run `npm run lint`, `npm test`, an explicitly configured `npm run build`, and `npm run test:browser`. The README explains local fixture mode.
- Keep project credentials out of Git. Remote publication, pushes and external resource creation require the owner's authorization.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
