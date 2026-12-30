import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { parseArgs } from "node:util";
import { EmDashClient } from "emdash/client";
import seed from "../seed/seed.json" with { type: "json" };

// Keep image bytes out of the Worker bundle. EmDash deduplicates uploads by
// content hash, so rerunning this after adding a project reuses existing files.
const { values } = parseArgs({
	options: {
		url: { type: "string", default: "http://127.0.0.1:4321" },
		link: { type: "boolean", default: false },
	},
});
const { url: baseUrl, link } = values;
const local = ["127.0.0.1", "localhost"].includes(new URL(baseUrl).hostname);
if (!local && (baseUrl !== "https://greenberry.ie" || !process.env.EMDASH_TOKEN)) {
	throw new Error("Use a local development server or set EMDASH_TOKEN for https://greenberry.ie");
}
const client = new EmDashClient({
	baseUrl,
	devBypass: local,
	token: local ? undefined : process.env.EMDASH_TOKEN,
});

// Artwork used by the templates and older homepage layouts.
const images = new Map([
	["/images/greenberry-mark.png", "Greenberry logo"],
	["/images/greenberry-social.jpg", "Greenberry"],
	["/images/greenberry-meath.webp", "Newgrange in the Boyne Valley, County Meath, at sunset"],
	["/images/greenberry-meath-small.webp", "Newgrange in the Boyne Valley, County Meath, at sunset"],
	["/images/work/cudden-preconstruction-desktop.webp", "Cudden Preconstruction desktop website"],
	["/images/work/cudden-preconstruction-mobile.webp", "Cudden Preconstruction mobile website"],
	["/images/previews/business.webp", "Cudden Preconstruction website preview"],
	["/images/previews/club.webp", "ISSC Vancouver GAA website preview"],
	["/images/previews/parish.webp", "Duleek and Bellewstown Parish website preview"],
	["/images/previews/school.webp", "Mount Hanover National School website preview"],
	["/images/clients/frmarkenglish.webp", "Fr. Mark English"],
	["/images/clients/grahambyrne.webp", "Graham Byrne"],
	["/images/clients/johnconlon.webp", "Fr. John Conlon"],
	["/images/clients/olivercudden.webp", "Oliver Cudden"],
]);

function collectImages(value) {
	if (!value || typeof value !== "object") return;
	const src = value.src ?? value.asset?.url;
	if (typeof src === "string" && src.startsWith("/images/") && !images.has(src)) {
		images.set(src, value.alt);
	}
	for (const item of Object.values(value)) collectImages(item);
}
collectImages(seed.content);

const library = new Map();
for (const [src, alt] of images) {
	if (!/^\/images\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g)$/.test(src)) {
		throw new Error(`Unexpected image path ${src}`);
	}
	const bytes = await readFile(new URL(`../public${src}`, import.meta.url));
	const item = await client.mediaUpload(bytes, basename(src), { alt });
	library.set(src, item);
}
console.log(`Imported or reused ${library.size} images on ${baseUrl}`);

// Portable Text uses asset references. Image fields, including those in older
// gallery repeaters, use MediaValue objects with a storage key instead.
function linkImages(value) {
	if (!value || typeof value !== "object") return value;
	if (Array.isArray(value)) return value.map(linkImages);
	if (value.provider === "external") {
		const item = library.get(value.src ?? value.url);
		if (!item) return value;
		if ("_ref" in value) {
			return { ...value, _ref: item.id, url: item.url, provider: "local" };
		}
		const { src, ...image } = value;
		return {
			...image, id: item.id, provider: "local", filename: item.filename,
			mimeType: item.mimeType, width: item.width, height: item.height,
			meta: { ...image.meta, storageKey: item.storageKey },
		};
	}
	return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, linkImages(child)]));
}

if (link) {
	const covers = new Map(seed.content.projects.map(({ slug, data }) => [slug, data.featured_image]));
	const fields = {
		projects: ["featured_image", "gallery", "content"],
		testimonials: ["client_logo"],
		services: ["featured_image", "content"],
		pages: ["layout"],
	};
	for (const [collection, names] of Object.entries(fields)) {
		for await (const { id } of client.listAll(collection, { status: "published", orderBy: "createdAt" })) {
			const entry = await client.get(collection, id, { raw: true });
			const { slug } = entry;
			const changes = {};
			for (const name of names) {
				const current = entry.data[name];
				const source = !current && collection === "projects" && name === "featured_image"
					? covers.get(slug) : current;
				if (!source) continue;
				const next = linkImages(source);
				if (JSON.stringify(next) !== JSON.stringify(current)) changes[name] = next;
			}
			if (!Object.keys(changes).length) continue;
			if (!entry._rev || !entry.publishedAt || entry.status !== "published" || entry.draftRevisionId !== null || entry.scheduledAt) {
				console.warn(`Skipped ${collection}/${slug} to protect unpublished changes`);
				continue;
			}
			const saved = await client.update(collection, id, { data: changes, _rev: entry._rev });
			if (saved.draftRevisionId) {
				await client.publish(collection, id, { publishedAt: entry.publishedAt });
			}
			console.log(`Linked images on ${collection}/${slug}`);
		}
	}
}
