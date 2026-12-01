import { getCollectionInfo, getEmDashCollection, getEmDashEntry, type MediaValue } from "emdash";
import type { LegacyPageFields } from "./legacy-content";
import { PORTFOLIO_PATH } from "./site";
import seed from "../../seed/seed.json";

interface TestimonialFields {
	title: string;
	client_name?: string | null;
	organisation?: string | null;
	quote: string;
	client_logo?: MediaValue | null;
	project_slug?: string | null;
}

export interface ClientTestimonial {
	title: string;
	organisation?: string;
	quote: string;
	logo?: MediaValue;
	projectSlug?: string;
}

const original = seed.content.testimonials.filter(({ status }) => status === "published");
const bySlug = new Map<string, TestimonialFields>(original.map(({ slug, data }) => [slug, data]));
const byOrganisation = new Map<string, TestimonialFields>(original.map(({ data }) => [data.organisation, data]));

function formatReview(data: TestimonialFields, slug?: string): ClientTestimonial {
	const known = (slug ? bySlug.get(slug) : undefined) ?? byOrganisation.get(data.organisation ?? "");
	const projectSlug = (data.project_slug === undefined ? known?.project_slug : data.project_slug)?.trim();
	return {
		title: data.client_name?.trim() || data.title,
		organisation: data.organisation || undefined,
		quote: data.quote,
		logo: data.client_logo ?? known?.client_logo ?? undefined,
		projectSlug: projectSlug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectSlug) ? projectSlug : undefined,
	};
}

export async function getClientTestimonials() {
	const result = await getEmDashCollection<"testimonials", TestimonialFields>("testimonials", {
		status: "published", orderBy: { published_at: "asc" },
	});
	// Older databases return an empty collection result before the content type exists.
	if (!result.error && (result.entries.length > 0 || await getCollectionInfo("testimonials"))) {
		return { entries: result.entries.map(({ id, data }) => formatReview(data, id)), cacheHint: result.cacheHint };
	}

	const home = await getEmDashEntry<"pages", LegacyPageFields>("pages", "home");
	const legacy = home.entry?.data.layout?.find((block) => block._type === "agency_testimonials");
	const prefix = `${PORTFOLIO_PATH}/`;
	const entries = legacy?.items.map((item) => formatReview({
		title: item.name,
		organisation: item.organisation,
		quote: item.excerpt?.trim() || item.quote,
		project_slug: item.project_url?.startsWith(prefix) ? item.project_url.slice(prefix.length) : undefined,
	})) ?? original.map(({ data, slug }) => formatReview(data, slug));
	return { entries, cacheHint: result.cacheHint, legacyCacheHint: home.cacheHint };
}
