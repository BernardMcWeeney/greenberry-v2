# Greenberry

The Greenberry agency website runs on Astro, Tailwind CSS and EmDash CMS. The Cloudflare adapter serves pages on demand, with the CMS database in D1 and uploaded media in R2.

The [Greenberry brand guide](brand/README.md) includes the fonts, colours and logo files.

## Run locally

Use Node.js 24 LTS, or Node.js 22.23.4 or later in the 22.x line.

```sh
npm ci
npm run dev
```

Use the local URL printed by Astro. On a new local database, open `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin` on that origin to add the Greenberry seed content and sign in as the local development administrator. The regular setup wizard is at `/_emdash/admin`.

## Import bundled images

The seed uses static image paths so the site works before the Media Library has been populated. After local setup, run `npm run media:import -- --link` while Astro is running. Use `--url http://127.0.0.1:4322` if Astro picked port 4322.

The import adds images referenced by the seed, templates and older homepage layouts to EmDash. It reuses files with identical content. Without `--link`, it only uploads files. With `--link`, it also publishes changes to matching image references and fills empty project covers by slug. It skips entries with drafts or scheduled changes and keeps publication dates. Templates still use the static files in `public/images`, so keep those files in the repository.

For production, pass `--url https://greenberry.ie` and supply `EMDASH_TOKEN` through the environment. The default target is the local server on port 4321.

## Edit the site

Sign in to EmDash, open [Our Work](https://greenberry.ie/portfolio) and click **Edit** once. Blue outlines mark fields you can change on the page. Click text to type, then click outside the field to save a draft. Click a cover to replace it from the Media Library. The featured preview and its matching project card use the same project. **Publish** makes pending changes on the page public. Switch off **Edit mode** to follow a project link normally. The arrow icon in the toolbar opens the full admin editor.

- **[Pricing → Site prices](https://greenberry.ie/_emdash/admin/content/pricing)** holds all website setup fees, Launch, Grow and Pro monthly rates, Website Care fees and the price per mailbox. Open the existing entry, enter amounts in euros without the currency symbol, then select **Publish changes** and confirm. The homepage, Plans, suite and service pages and offer metadata read this entry. The lowest monthly rate supplies the “from” price. Keep the slug `site-prices`. Editors can also select **Edit site prices** on `/plans`.
- **Pages** holds titles, introductions and rich-text bodies. Edit Home for the homepage headline and intro. The three fields labelled **Our Work** apply to the page with slug `portfolio` and control its small label, button text and project section heading. Keep price amounts out of page text so prices stay in sync. **Services** contains the individual service pages with slugs `care`, `email`, `seo` and `brand` under `/services/`.
- **Website Suites** holds the four sector pages. **Projects** holds case studies. Add screenshots at the end of Body as individual images or a Gallery block to group them with the cover in the project gallery. Turn on **Feature on home page** and publish the change to show the project on the homepage. The section shows up to 12 featured projects, newest first.
- **Testimonials** uses Project title in the admin list and Client name for public attribution. Set the Case study slug to link the quote to a project, then publish to show it in the homepage slider and on the matching project page.
- **Menus** controls the footer call to action and the client portal URL. The header links are defined in the site so they match its main routes.
- The **SEO** panel on a published entry controls its title, description, social image, canonical URL and indexing. Use **Settings → SEO** for site-wide defaults.
- The five policy pages are maintained in `src/pages/`. Update the version and date in `src/layouts/LegalLayout.astro` when revising the policies.

The seed provisions new installations. Existing databases retain their saved layouts and project fields. The homepage can still read older testimonial blocks until a Testimonials collection is added through EmDash. Before removing older project fields, move the gallery images and captions into Body. The current schema is in `seed/seed.json`. Older Testimonials collections can add `client_name` and `project_slug` as optional String fields and `client_logo` as an optional Image field. Copy each existing testimonial title into `client_name` before changing the title to the project's name. The original client logos and case study links are available through the bundled defaults.

Tailwind tokens for the public site are in `src/styles/tailwind.css` and `src/styles/theme.css`.

## Search and AI discovery

- `/sitemap.xml` lists published canonical pages, suites and client work. `/robots.txt` is served by EmDash. The seeded rules allow public pages and media, and exclude the CMS and enquiry endpoints. On an existing installation, review any custom rules in **Settings → SEO**. Check the rules served on the production domain after cutover, including Cloudflare’s crawler settings.
- When the site is ready to be indexed, select **Settings → General → Go live** and submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools. Google’s AI search features use the same crawlable and indexable pages as Search. ChatGPT search uses `OAI-SearchBot`, which is separate from the training crawler. [EmDash SEO](https://docs.emdashcms.com/guides/seo/) · [Google AI search guidance](https://developers.google.com/search/docs/appearance/ai-features) · [OpenAI crawlers](https://developers.openai.com/api/docs/bots)
- For an AI assistant that needs CMS access, EmDash already exposes `/_emdash/api/mcp`. Sign in with OAuth and grant only the scopes the assistant needs. It requires authentication and serves a different purpose from public crawling. [EmDash MCP guide](https://docs.emdashcms.com/guides/ai-tools/)

## Cloudflare deployment

The `greenberry-v2` Worker runs in the Greenberry Cloudflare account. It has its own D1 database, R2 media bucket, and KV session namespace. The public preview uses `https://greenberry-v2.greenberry.workers.dev`.

```sh
npm ci
npm run typecheck
npm run deploy
```

Keep the binding names and resource IDs in `wrangler.jsonc` when deploying updates. EmDash applies its core migrations on the first request after an upgrade and keeps content in the existing D1 database. Use the EmDash admin for routine content changes. Apply schema changes to an existing site through EmDash and mirror them in `seed/seed.json` for new installations. Run `npx emdash types` against the updated site and `npx wrangler types` after Worker binding changes.

The first administrator registers a passkey through the EmDash setup wizard. While the `GREENBERRY_SETUP_PASSWORD` Worker secret is set, the wizard has an additional HTTP sign-in with username `greenberry`. After the owner completes setup, remove that temporary secret in the Worker settings. Keep the separate `EMDASH_ENCRYPTION_KEY` in Cloudflare and a secure backup for encrypted plugin settings.

The production domains are configured in `wrangler.jsonc`. Public pages on `www.greenberry.ie` redirect to `https://greenberry.ie`. The [EmDash admin](https://greenberry.ie/_emdash/admin) uses the production site address. For passkeys registered on the Worker preview, see [EmDash’s domain change guide](https://docs.emdashcms.com/guides/change-domain/). The previous sitemap filenames redirect to `/sitemap.xml`.

## Outbound email

EmDash uses Cloudflare Email Sending for account recovery, invitations, and other transactional email. EmDash lists the provider under **Settings → Email**. The contact form also uses the `EMAIL` binding to deliver website enquiries to `office@greenberry.ie` from `cms@notify.greenberry.ie`, with the enquirer as the reply-to address. The `ENQUIRY_LIMIT` binding limits repeated submissions. Local development simulates delivery.
