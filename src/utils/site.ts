export const SITE_URL = "https://greenberry.ie";
export const SITE_NAME = "Greenberry";
export const SITE_DESCRIPTION =
	"Greenberry builds fully managed websites for Irish businesses, clubs, parishes, schools and community groups. Design, hosting, SEO and ongoing support.";

export const PORTFOLIO_PATH = "/portfolio";

export function projectPath(slug: string): string {
	return `${PORTFOLIO_PATH}/${encodeURIComponent(slug)}`;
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
