# Deploy BitAxiom

GitHub and Vercel deliver changes to the application. Sanity stores the publication and sends a signed notification when content changes. Once these connections are set up, an article can go from draft to a shareable production URL entirely in Studio.

## 1. Start locally

Use Node.js 24 LTS and npm. On a fresh checkout, run the following from the directory containing `package.json`. If `.env.local` already exists, edit it directly.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open [the local website](http://localhost:3000) and [the local Studio route](http://localhost:3000/studio). The example explicitly selects fixture content so you can browse the publication immediately. Switch to Sanity in the next step to sign in and edit. Node 24 is available on Vercel. [Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

## 2. Connect a Sanity Free project

1. For a new publication, sign in to your Sanity account from the repository and create an empty project with a public dataset. These commands create the account-side resources when **you** run them. Select the organization where you want to own the project. If you already have the intended project and dataset, use those instead. [Sanity project commands](https://www.sanity.io/docs/cli-reference/projects)

   ```sh
   npx sanity login
   npx sanity projects create "BitAxiom" --dataset production --dataset-visibility public
   ```

2. Open the project in Sanity Manage. Copy its project ID, confirm that the plan is Free and that **Datasets → production** has **Public** visibility. Use your Administrator membership to write and publish as the single author. The other Free role, Viewer, has read access. [Sanity Manage](https://www.sanity.io/manage) · [Sanity plan roles](https://www.sanity.io/pricing)
3. Under the project's **Settings → API → CORS origins**, add `http://localhost:3000` and enable **Allow credentials** for this origin. After assigning a production hostname, add that exact HTTPS origin with credentials too. An origin contains the protocol, host and optional port. Omit `/studio`, trailing paths and wildcards. The local server can also bind to `127.0.0.1`, but opening Studio through that hostname would require its own origin. [Sanity CORS setup](https://www.sanity.io/docs/content-lake/cors)
4. For the optional article Preview tab, use **Settings → API → Tokens → Add new token**, select **Viewer**, and store it in `SANITY_API_READ_TOKEN`. Your Sanity login already authorizes Studio edits and publishing. A server token is only needed for the separate draft preview. [Sanity project tokens](https://www.sanity.io/docs/content-lake/http-auth)
5. Update `.env.local` using the table below, switch `CONTENT_MODE` to `sanity`, and restart `npm run dev`. Open `/studio`, sign in, and publish the author and taxonomy documents you want to use. A connected dataset with no published articles shows an empty publication. [First article workflow](./CONTENT_PUBLISHING.md)

### Environment values

| Name | Local development or CI | Vercel Production |
| --- | --- | --- |
| `CONTENT_MODE` | `fixtures` for local samples, `sanity` for your Content Lake | `sanity` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` for the dev server | Defaults to `https://bitaxiom.vercel.app` from `config/site.js`. Set an override only for a different canonical HTTPS origin. |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | The actual project ID in Sanity mode | Same project ID |
| `NEXT_PUBLIC_SANITY_DATASET` | `production`, or the actual public dataset you choose | Name of the public dataset that Studio will edit |
| `NEXT_PUBLIC_SANITY_API_VERSION` | `2025-02-19` | `2025-02-19` |
| `SANITY_REVALIDATE_SECRET` | Only needed to exercise a signed webhook | A strong random secret, identical to the Sanity webhook's **Secret** |
| `SANITY_API_READ_TOKEN` | Optional server-only Viewer token for draft previews | Optional server-only Viewer token for draft previews |
| `ALLOW_FIXTURE_BUILD` | `1` only for a deliberate local or CI production-mode fixture build | Leave unset |

Keep the project ID, dataset and API version consistent between the read client and Studio. The `NEXT_PUBLIC_` settings are public configuration. Store the two server secrets in local environment files or the appropriate Vercel project environment. Generate the webhook secret in your own terminal, for example with `openssl rand -hex 32`.

## 3. Connect GitHub and Vercel Hobby

1. When ready to host the source, create an empty repository in your own GitHub account. Review the staged files, including `package-lock.json`, and confirm that `.env.local`, build outputs and dataset exports are excluded. Commit your application on `main`. If the repository already has the initial commit, use that history. Add the remote URL GitHub gives you and push `main` when you intend to upload the code. GitHub's instructions include the commands for an existing local repository. [Publish existing code to GitHub](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)
2. In Vercel, select your personal **Hobby** scope, choose **Add New → Project**, connect GitHub, allow access to the selected repository, and import it. Use the directory containing `package.json` as the root, **Next.js** as the framework preset, Node **24.x**, npm installation from the lockfile, and the normal `npm run build` command. Leave the output directory on the framework default. Hobby is intended for personal, non-commercial hosting and has usage limits. [Git integration](https://vercel.com/docs/git) · [Hobby plan](https://vercel.com/docs/plans/hobby) · [Vercel terms](https://vercel.com/legal/terms)
3. In the project's **Environment Variables**, enter the production column above. Use your own stable custom domain or the stable project domain assigned by Vercel. If you learn the assigned hostname only after creating the project, read it in **Settings → Domains**, set the canonical origin, and redeploy once. Permanent public links, RSS and social metadata all use this origin. Vercel applies environment changes to the next deployment. [Vercel domains](https://vercel.com/docs/domains) · [Environment variables](https://vercel.com/docs/environment-variables)
4. Deploy and verify that the production environment tracks `main`. A push to the production branch deploys application code. For Vercel branch previews, configure the required public variables and use the canonical production origin for links. Scope production secrets to Production unless a specific trusted preview needs its own credentials. The CI fixture build runs independently of account credentials. [Vercel environments](https://vercel.com/docs/deployments/environments) · [Deploying with Git](https://vercel.com/docs/git)
5. Add the stable production origin to Sanity CORS as in step 2. For analytics, open the Vercel project's **Analytics** tab, enable **Web Analytics**, and deploy the application with the included analytics component. Visit a public page and check the dashboard after events are processed. Verify the public origin in a signed-out browser. [Web Analytics setup](https://vercel.com/docs/analytics/quickstart)

## 4. Configure the publishing webhook

In the Sanity project, go to **Settings → API → Webhooks → Create webhook**. Give it a descriptive name and use the following settings. [Sanity webhook configuration](https://www.sanity.io/docs/content-lake/webhooks)

| Setting | Value |
| --- | --- |
| URL | Your public production origin followed by `/api/revalidate` |
| Dataset | The site's configured dataset, usually `production` |
| HTTP method | `POST` |
| Triggers | **Create**, **Update** and **Delete** |
| Draft and version events | Both off |
| Secret | Exactly the value of `SANITY_REVALIDATE_SECRET` in Production |
| Enabled | On |

Paste this expression into **Filter**.

```groq
coalesce(after()._type, before()._type) in ["article", "author", "category", "tag"]
```

Paste this object into **Projection**.

```groq
{"_type": coalesce(after()._type, before()._type)}
```

For deletion, including an unpublish, only the previous document can supply the type. This projection also works for creates and updates. Sanity signs the raw request using the Secret field. The route verifies the signature and expires the shared `engineering-publication` cache tag. A subsequent read goes to the Sanity origin. Cached article lookups, listings, references, sitemap and feed share that tag. The five-minute fallback refreshes on traffic if delivery fails. Sanity needs a publicly reachable HTTPS destination to deliver this production webhook. [Sanity webhook validation](https://www.sanity.io/docs/nextjs/validating-sanity-webhooks-nextjs) · [Next.js tag expiration](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)

## 5. Confirm the live workflow

Use a disposable article in a controlled dataset or a real article you intend to publish. Inspect the public site in a separate, signed-out browser window. Record its canonical URL and the current Vercel deployment before publishing.

| Check | Expected result |
| --- | --- |
| Save a draft with a unique title and slug | Studio can reopen the draft. Public search, RSS and sitemap omit it. Opening its public URL returns the missing-article page. |
| Open the article's **Preview** tab if configured | The private view renders the draft. Pasting the clean `/preview/<slug>` path into the signed-out window yields no draft content. |
| Publish with a publication time in the past | A successful delivery appears in the webhook activity log. The canonical article opens, the article list and taxonomy pages include it, and the sitemap and recent RSS entries update. The production deployment ID stays the same. |
| Edit and republish | A newly loaded article and listing reflect the new text. The original slug still works. Updating an author or taxonomy document refreshes the dependent article too. |
| Unpublish after visiting the cached URL | The previous public URL returns the missing-article page and the article disappears from listings, sitemap and RSS. The author can still open the draft in Studio. |
| Delete a disposable, published article | The signed-out URL and indexes clear after the Delete notification. Check an article that used to link to it through a related-articles section. |
| Inspect the share preview | View the canonical URL, title, description and absolute image URL in page source. Inspect the public link in LinkedIn before sharing. [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) |

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| Build rejects the configuration | Check the target environment, `CONTENT_MODE=sanity`, actual project ID, fixed API version and HTTPS canonical origin. Vercel deployments always require Sanity mode. Redeploy after changing Vercel variables. |
| Studio reports a CORS or sign-in error | Compare the exact browser origin with the credentialed CORS entry, then verify that the signed-in account belongs to the intended project. |
| Site loads but appears empty | Check the Studio's project and dataset, native Publish state, slug and publication datetime. A future-dated article waits for its time and the next content refresh. |
| Publish succeeds but old text persists | Check the webhook's delivery attempts and HTTP status. Check Create/Update/Delete, dataset, filter, projection, the Secret value at both ends and production URL. Reload after delivery. A page left open in a tab is a snapshot. |
| Studio works but Preview fails | Check the Viewer token's scope and expiry, restart or redeploy after changing it, save the article slug, then reopen Preview from Studio. |
| Public share card seems stale | Check the site's current metadata and image first, then request a refresh in LinkedIn Post Inspector. Social crawlers keep a separate cache. |

The local tests exercise application behavior with controlled data. Successful live Studio sign-in, real publish/edit/unpublish delivery, Vercel analytics collection and LinkedIn crawler results need checking in your own accounts.
