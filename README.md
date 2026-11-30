# Greenberry

The Greenberry agency website runs on Astro and EmDash CMS. The Cloudflare adapter serves pages on demand, with the CMS database in D1 and uploaded media in R2.

## Run locally

Use Node.js 24 LTS, or Node.js 22.23.4 or later in the 22.x line.

```sh
npm ci
npm run dev
```

Use the local URL printed by Astro. On a new local database, open `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin` on that origin to add the Greenberry seed content and sign in as the local development administrator. The regular setup wizard is at `/_emdash/admin`.

## Edit the site

- **Pages → Home → Layout** holds the hero and project previews, website plans, selected work, client testimonials and the enquiry process. From the signed-in homepage, turn on **Edit mode** and click a section to open Layout. Update monthly prices and setup fees in **Services directory**. Update full quotes, excerpts, client images and links in **Client testimonials**. **Pages → Plans → Content** holds the editable comparison table.
- **Pages → Contact → Layout** controls the quote form heading and whether the form appears.
- **Projects** holds the case studies and images. Use **Feature on home page** to select the work shown there.
- **Website Suites** holds the sector pages. **Menus** controls the header navigation, footer call to action and client portal link.
- The **SEO** panel on a published entry controls its title, description, social image, canonical URL and indexing. Use **Settings → SEO** for the site-wide defaults.

The seed provisions new installations. It does not overwrite content that editors have already saved.

## Cloudflare deployment

The `greenberry-v2` Worker runs in the Greenberry Cloudflare account. It has its own D1 database, R2 media bucket, and KV session namespace. The public preview uses `https://greenberry-v2.greenberry.workers.dev`.

```sh
npm ci
npm run typecheck
npm run deploy
```

Keep the binding names and resource IDs in `wrangler.jsonc` when deploying updates. EmDash applies its core migrations on the first request after an upgrade and keeps content in the existing D1 database. Use the EmDash admin for routine content changes. Apply schema changes to an existing site through EmDash and mirror them in `seed/seed.json` for new installations. Run `npx emdash types` against the updated site and `npx wrangler types` after Worker binding changes.

The first administrator registers a passkey through the EmDash setup wizard. While the `GREENBERRY_SETUP_PASSWORD` Worker secret is set, the wizard has an additional HTTP sign-in with username `greenberry`. After the owner completes setup, remove that temporary secret in the Worker settings. Keep the separate `EMDASH_ENCRYPTION_KEY` in Cloudflare and a secure backup for encrypted plugin settings.

The production canonical origin is `https://greenberry.ie`. At cutover, bind the live domains to the verified Worker and follow [EmDash’s domain change flow](https://docs.emdashcms.com/guides/change-domain/) to move the admin sign-in. In EmDash, use **Settings → General → Go live** when the site is ready for indexing, then submit `https://greenberry.ie/sitemap.xml` in Search Console. The previous sitemap filenames redirect to the new sitemap.

## Outbound email

EmDash uses Cloudflare Email Sending for account recovery, invitations, and other transactional email. EmDash lists the provider under **Settings → Email**. The contact form also uses the `EMAIL` binding to deliver website enquiries to `office@greenberry.ie` from `cms@notify.greenberry.ie`, with the enquirer as the reply-to address. The `ENQUIRY_LIMIT` binding limits repeated submissions. Local development simulates delivery.
