# Working on Engineering Notes

- Use Node 24, npm, JavaScript and the App Router. Commit the lockfile with package changes.
- Public UI belongs in `app/(public)`. Keep Studio imports within its own route and configuration. Centralize publication identity and project records in `config/`.
- Change Studio schemas and Portable Text renderers together. Preserve existing published slugs, block types and references. Register each new rich object in both the editing and rendering paths.
- Keep public GROQ in `sanity/lib/queries.js`. Parameterize user input, project summary fields for listings, use the published perspective and apply the publication-time cutoff. Public reads carry the shared content tag and five-minute fallback.
- Draft reads require the authenticated preview route, a server-only Viewer token and no-store. Keep local sample content in `fixtures/`. Never seed a dataset as part of a build.
- For changes to reading or publishing, run `npm run lint`, `npm test`, an explicitly configured `npm run build`, and `npm run test:browser`. The README explains local fixture mode.
- Keep project credentials out of Git. Remote publication, pushes and external resource creation require the owner's authorization.
