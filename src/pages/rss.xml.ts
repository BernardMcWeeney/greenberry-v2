import type { APIRoute } from "astro";
import { getEmDashCollection, getSiteSettings } from "emdash";
import { escapeXml, getSiteTagline, projectPath, SITE_NAME, SITE_URL } from "../utils/site";

export const GET: APIRoute = async () => {
	const siteUrl = SITE_URL;
	const settings = await getSiteSettings();
	const siteTitle = settings?.title || SITE_NAME;
	const siteDescription = getSiteTagline(settings?.tagline);

	const { entries: projects } = await getEmDashCollection("projects", {
		orderBy: { published_at: "desc" },
		limit: 20,
	});

	const items = projects
		.map((project) => {
			if (!project.data.publishedAt) return null;
			const pubDate = project.data.publishedAt.toUTCString();

			const projectUrl = new URL(projectPath(project.id), siteUrl).href;
			const title = escapeXml(project.data.title || "Untitled");
			const description = escapeXml(project.data.summary || "");

			return `    <item>
      <title>${title}</title>
      <link>${projectUrl}</link>
      <guid isPermaLink="true">${projectUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${description}</description>
    </item>`;
		})
		.filter(Boolean)
		.join("\n");

	const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteTitle)}</title>
    <description>${escapeXml(siteDescription)}</description>
    <link>${new URL("/", siteUrl).href}</link>
    <atom:link href="${new URL("/rss.xml", siteUrl).href}" rel="self" type="application/rss+xml"/>
    <language>en-IE</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

	return new Response(rss, {
		headers: {
			"Content-Type": "application/rss+xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
