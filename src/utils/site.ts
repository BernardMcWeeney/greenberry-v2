import type { PricedPlan, UnitRate } from "./pricing";

export const SITE_URL = "https://greenberry.ie";
export const SITE_NAME = "Greenberry";
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const SITE_TAGLINE = "Websites, taken care of.";
export const SITE_DESCRIPTION =
	"Professional websites. Reliable hosting. Real human support. All taken care of.";
export const SITE_PROMISE = "We look after your website, so you can focus on what matters.";

const previousTaglines = [
	"Web design, development and ongoing website care for Irish businesses and communities.",
	"Design, hosting and ongoing website care from Co. Meath, for organisations across Ireland.",
];

export function getSiteTagline(value?: string | null): string {
	const tagline = value?.trim();
	return tagline && !previousTaglines.includes(tagline) ? tagline : SITE_TAGLINE;
}

export const REVIEWS_URL = "https://www.google.com/maps?cid=11347468863276206219";

export const PORTFOLIO_PATH = "/portfolio";

export function projectPath(slug: string): string {
	return `${PORTFOLIO_PATH}/${encodeURIComponent(slug)}`;
}

export function servicePath(slug: string): string {
	return `/services/${encodeURIComponent(slug)}`;
}

export function safeInternalLink(value?: string | null): string | undefined {
	if (value?.startsWith("#")) return value;
	if (!value?.startsWith("/") || value.startsWith("//") || /[\\\s]/.test(value)) return;
	return value;
}

export function safeExternalUrl(value?: string | null): string | undefined {
	if (!value) return;
	try {
		const url = new URL(value);
		if (url.protocol === "https:" || url.protocol === "http:") return url.href;
	} catch {
		return;
	}
}

export function escapeXml(value: string): string {
	return value.replace(/[&<>"']/g, (character) => {
		const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
		return entities[character];
	});
}

export function breadcrumbSchema(crumbs: { name: string; path: string }[]) {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: crumbs.map(({ name, path }, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name,
			item: new URL(path, SITE_URL).href,
		})),
	};
}

export function offeringSchema({ name, label, description, path, directory, pricing, unitRate }: {
	name: string;
	label: string;
	description: string;
	path: string;
	directory: "suites" | "services";
	pricing?: { setup: number; setupLabel: string; plans: readonly PricedPlan[] };
	unitRate?: UnitRate;
}) {
	const { "@context": context, ...breadcrumbs } = breadcrumbSchema([
		{ name: "Home", path: "/" },
		{ name: directory === "suites" ? "Website Suites" : "Services", path: `/${directory}` },
		{ name: label, path },
	]);
	const url = new URL(path, SITE_URL).href;
	return {
		"@context": context,
		"@graph": [
			breadcrumbs,
			{
				"@type": "Service",
				"@id": `${url}#service`,
				name,
				description,
				url,
				provider: { "@id": ORGANIZATION_ID },
				areaServed: { "@type": "Country", name: "Ireland" },
				offers: unitRate ? {
					"@type": "Offer",
					url,
					priceSpecification: { "@type": "UnitPriceSpecification", price: unitRate.amount, priceCurrency: "EUR", unitText: unitRate.unit },
				} : pricing?.plans.map((plan) => ({
					"@type": "Offer",
					name: plan.name,
					url,
					priceSpecification: [
						{ "@type": "UnitPriceSpecification", price: plan.monthly, priceCurrency: "EUR", unitText: "month" },
						{ "@type": "PriceSpecification", name: `One-time ${pricing.setupLabel}`, price: pricing.setup, priceCurrency: "EUR" },
					],
				})),
			},
		],
	};
}
