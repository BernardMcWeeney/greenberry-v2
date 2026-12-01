import type { APIRoute } from "astro";
import { getEmDashCollection, getEmDashEntry, getRequestContext, getSeoMeta, runWithContext } from "emdash";
import { legalPageLinks } from "../utils/legal-pages";
import { suites } from "../utils/offerings";
import { legacyServiceSlugs } from "../utils/services";
import { absoluteImageUrl } from "../utils/media";
import { escapeXml, projectPath, servicePath, SITE_URL } from "../utils/site";

const collections = ["pages", "projects", "suites", "services"] as const;
const suiteArtwork = new Map<string, string>(suites.map(({ slug, art }) => [`/suites/${slug}`, art.src]));
const legalPaths = legalPageLinks.map(({ href }) => href);
const builtInPaths = [
	"/", "/about", "/contact", "/plans", "/portfolio", "/services", "/suites",
	...suiteArtwork.keys(), ...legalPaths,
];
const reservedPageSlugs = new Set(["404", "work", ...legacyServiceSlugs, ...legalPaths.map((path) => path.slice(1))]);

async function collectionUrls(collection: (typeof collections)[number]) {
	const urls: string[] = [];
	const configuredPaths: string[] = [];
	let cursor: string | undefined;

	do {
		const result = await getEmDashCollection(collection, {
			limit: 16,
			status: "published",
			cursor,
			orderBy: { created_at: "asc" },
		});
		if (result.error) throw result.error;

		// EmDash's collection query omits per-entry SEO settings. Load them
		// the same way that each public page resolves its canonical and robots.
		const entries = await Promise.all(result.entries.map(({ id }) => getEmDashEntry(collection, id)));
		for (const { entry, error } of entries) {
			if (error) throw error;
			if (!entry || (collection === "pages" && reservedPageSlugs.has(entry.id))) continue;
			const slug = encodeURIComponent(entry.id);
			const path =
				collection === "projects" ? projectPath(entry.id) :
				collection === "services" ? servicePath(entry.id) :
				collection === "suites" ? `/suites/${slug}` :
				entry.id === "home" ? "/" : `/${slug}`;
			configuredPaths.push(path);
			const url = new URL(path, SITE_URL).href;
			const artwork = suiteArtwork.get(path);
			const image = "featured_image" in entry.data && entry.data.featured_image
				? absoluteImageUrl(entry.data.featured_image, SITE_URL)
				: artwork ? new URL(artwork, SITE_URL).href : undefined;
			const seo = getSeoMeta(entry, { siteUrl: SITE_URL, path, defaultOgImage: image });
			if (seo.robots?.includes("noindex") || (seo.canonical && seo.canonical !== url)) continue;

			const lastmod = entry.data.updatedAt.toISOString();
			const imageXml = seo.ogImage
				? `<image:image><image:loc>${escapeXml(seo.ogImage)}</image:loc></image:image>` : "";
			urls.push(`<url><loc>${escapeXml(url)}</loc><lastmod>${lastmod}</lastmod>${imageXml}</url>`);
		}
		cursor = result.nextCursor;
	} while (cursor);

	return { urls, configuredPaths };
}

export const GET: APIRoute = async () => {
	try {
		const context = getRequestContext();
		const collect = () => Promise.all(collections.map(collectionUrls));
		const results = context
			? await runWithContext({ ...context, editMode: false, preview: undefined }, collect)
			: await collect();
		const configuredPaths = new Set(results.flatMap((result) => result.configuredPaths));
		const urls = results.flatMap((result) => result.urls);
		for (const path of builtInPaths) {
			if (!configuredPaths.has(path)) urls.push(`<url><loc>${escapeXml(new URL(path, SITE_URL).href)}</loc></url>`);
		}
		const body = [
			'<?xml version="1.0" encoding="UTF-8"?>',
			'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
			...urls,
			"</urlset>",
		].join("\n");
		return new Response(body, {
			headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300" },
		});
	} catch (error) {
		console.error("Could not generate Greenberry’s sitemap", error);
		return new Response("Could not generate the sitemap", { status: 500 });
	}
};
