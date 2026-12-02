# Publish an engineering article

Open `/studio` on the connected site and sign in to the Sanity project. Your account controls editing and publishing. Studio saves drafts as you work. The public article keeps its last published version until you publish the changes. [Sanity content operations](https://www.sanity.io/docs/user-guides/content-operations-cheatsheet)

## Set up the byline and topics

1. In the author section, create **Prasad Mhaskar** with the slug `prasad-mhaskar`. Write a short byline biography and an extended introduction, then publish the author. The site looks up that slug for its author page. Add only the profile links and contact details you want to make public.
2. Open **Categories**. Create a category for the article's primary subject, generate its slug, add a short description, and publish it. A category name such as *Distributed Systems* can have the slug `distributed-systems`.
3. Open **Tags** and publish any labels you intend to reuse across articles. The projects page uses the tag slugs `authentication` and `rag` to associate articles with Advanced Authentication System and DocMind AI respectively.

## Prepare a draft

1. Create an article from **All articles**. Enter a descriptive title and a one- or two-sentence description. Both also appear on listing pages.
2. Generate the slug from the title, then read the final `/blogs/<slug>` aloud. A short, stable slug makes a good LinkedIn link. Changing the title later can leave the slug as it is. [Sanity slugs](https://www.sanity.io/docs/studio/slug-type)
3. Select the author, one category and any relevant tags. Check the publication datetime and timezone. Use **Featured** when the article should appear among the homepage selections.
4. Add the body. Optionally upload a cover, write the cover alternative text, and add a social-sharing image. A custom social image takes precedence over the cover. The publication has a fallback image for text-only articles.
5. Optionally enter an SEO title and description. The normal title and description are suitable defaults. Enter a GitHub source or LinkedIn post URL only once it exists.

## Move a technical draft into Portable Text

Paste prose a section at a time. Pasting from a rendered document or web view can preserve supported marks and lists. On a fresh line, typing `##` followed by a space creates an H2, `###` starts an H3, and `1.` or `-` followed by a space starts a list. The toolbar also provides these styles. Use Cmd/Ctrl+B for bold, Cmd/Ctrl+I for italic, and Cmd/Ctrl+U for underline. Studio converts supported structures into Portable Text objects. A complete Markdown file with fenced code, embedded HTML, pipe tables or footnotes needs editorial review and manual insertion of the corresponding supported blocks. [Sanity editor configuration](https://www.sanity.io/docs/studio/portable-text-editor-configuration) · [Keyboard shortcuts](https://www.sanity.io/docs/studio/sanity-studio-keyboard-shortcuts)

| Material | How to enter it |
| --- | --- |
| Headings | Use H2 for major sections and H3 for subsections. H4 is available within a subsection. The article title supplies the page H1. The public table of contents uses H2 and H3. |
| Java, SQL and other code | Insert a code block. Choose the language, optionally add the filename, then paste plain code with its indentation and line breaks. Omit Markdown fences. Use Plain text for logs or an unsupported language. The reader sees highlighting and a copy button. |
| Tables | Insert a table object. Put column labels in the header row, then enter the data cells in reading order. Give rows the same number of cells and use a short caption to identify what the values describe. Recreate pipe-delimited tables in the table editor. |
| Images and architecture diagrams | Insert a technical image and upload the file. Describe the diagram's takeaway in the alt text. Add a caption for context and explain intricate flows in surrounding prose. Choose a legible diagram at mobile width. |
| Callouts | Insert a callout, select **Info**, **Warning** or **Tip**, and enter the message. Use a warning for a concrete failure mode and a tip for a practical shortcut. |
| Links | Select the relevant words. For another article, use the internal article reference. For official documentation or another external site, paste the full HTTPS URL. |
| Inline code and quotation | Use inline code for identifiers such as `publishedAt`. Use the blockquote style for quoted prose. Use the separator object for a thematic break. |

After pasting, review the list nesting, headings, table headers and code indentation in Preview. Reading time is calculated from the text and code in the article.

## Preview, publish and share

1. With the optional Viewer token configured, open the article's **Preview** tab next to the editor. Set a slug and wait for Studio's autosave to settle. The embedded pane opens an authenticated article preview using your Studio session. Use the pane's reload control after further edits. A clean preview URL requires an active draft session. [Sanity iframe preview pane](https://github.com/sanity-io/plugins/tree/main/plugins/sanity-plugin-iframe-pane) · [Next.js draft preview integration](https://www.sanity.io/docs/visual-editing/visual-editing-with-next-js-app-router)
2. Check the outline, article body, desktop and mobile line widths, cropping, and links. Review required-field and slug warnings. Keep the article in draft to continue later.
3. Select **Publish** when the article is ready. Open the production origin followed by `/blogs/<slug>` in a signed-out window. For an article published with a future datetime, the website reveals it after that instant and a cache refresh. A working webhook normally refreshes current changes on the next read. Future dates use the five-minute fallback on visitor traffic. A scheduled time by itself leaves a draft private.
4. Use **Copy link** or the LinkedIn sharing control on the public article. The address should be the canonical production URL. Check the image and headline in LinkedIn Post Inspector if an older card appears. After posting on LinkedIn, paste its URL into the article's optional LinkedIn field and publish the edit. [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/)

## Maintain published articles

| Editorial action | Effect |
| --- | --- |
| Correct or expand an article | Open the published article, edit its draft and publish. Keep the original publication datetime. Use the editorial update datetime when readers should see a meaningful revision date. |
| Change featured placement or topic | Update Featured, category or tags, then publish. Relevant homepage sections, listings, category pages and tag pages refresh. Renaming the referenced category or author requires publishing that document. |
| Withdraw temporarily | Select **Unpublish** in the document actions. Studio keeps a draft. The public page, listing entry and feed entry disappear after revalidation. |
| Delete permanently | Choose **Delete** only for material you intend to remove. If another document references it, review Studio's reference warnings first. Export a copy before deleting work you may need later. [Sanity document actions](https://www.sanity.io/docs/studio/document-actions) |

Published slugs can already appear in bookmarks, other articles and LinkedIn posts. Read the slug warning before changing one. To repair an accidental change, restore the old slug and republish. For an intentional move, update links in existing posts or documents you control. If older external links must keep working, add a permanent host or Next.js redirect from the exact old article path to the new canonical path. Slug history and permanent redirects are editorial deployment decisions. Verify the old URL, the destination and the refreshed sitemap. [Next.js permanent redirects](https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects)

## Export and restore a backup

Git contains application code, schemas and local test content. Back up real articles, drafts, references and image files from Sanity. On a machine with access to the project, the following example writes an archive outside the checkout. Confirm the selected project and dataset when prompted. You can pass `--project` followed by the real project ID to select it explicitly.

```sh
npx sanity login
umask 077
mkdir -p "$HOME/engineering-notes-backups"
backup_file="$HOME/engineering-notes-backups/production-$(date -u +%Y%m%dT%H%M%SZ).tar.gz"
npx sanity datasets export production "$backup_file"
tar -tzf "$backup_file"
```

The default export includes draft documents and downloads asset binaries. Check export warnings for missing assets, inspect the archive listing, and store a protected copy outside the repository. A dataset export covers content. Keep a separate record of the project ID, origin settings and webhook configuration in your own account documentation. [Sanity dataset exports](https://www.sanity.io/docs/content-lake/exporting-data)

To rehearse a restore, select an empty dataset you control and check its visibility. In the same shell, set `restore_dataset` to its exact name and run `npx sanity datasets import "$backup_file" --dataset "$restore_dataset"`. Select the intended project if prompted. Inspect representative article references and images in a Studio connected to that dataset. The default import reports document ID collisions. The `--missing` flag skips existing IDs and `--replace` overwrites them. Take a new export and review the intended destination before an import that would affect live content. [Sanity dataset imports](https://www.sanity.io/docs/content-lake/importing-data)
