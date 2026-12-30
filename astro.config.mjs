import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { cloudflareEmail } from "@emdash-cms/cloudflare/plugins";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";
import { Features } from "lightningcss";

export default defineConfig({
	site: "https://greenberry.ie",
	trailingSlash: "ignore",
	output: "server",
	cache: { provider: cacheCloudflare() },
	adapter: cloudflare(),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	vite: {
		plugins: [tailwindcss()],
		// In dev the admin and inline editor must share ProseMirror's plugin keys.
		optimizeDeps: {
			include: [
				"@emdash-cms/admin/internal/portable-text",
				"@emdash-cms/admin/internal/editorial-editor",
				"prosemirror-state", "prosemirror-model", "prosemirror-view",
				"prosemirror-transform", "prosemirror-gapcursor", "prosemirror-tables",
			],
		},
		css: {
			// Keep light-dark() native so the footer theme switcher works in
			// production. For older browsers, Lightning CSS otherwise rewrites
			// it into variables that follow only prefers-color-scheme, which the
			// :root.light / :root.dark color-scheme rules in Base.astro can't
			// reach. Browsers without light-dark() get the light fallback in
			// tokens.css.
			lightningcss: { exclude: Features.LightDark },
		},
	},
	integrations: [
		react(),
		emdash({
			toolbar: "client",
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [
				cloudflareEmail({
					from: { email: "cms@notify.greenberry.ie", name: "Greenberry" },
					replyTo: "office@greenberry.ie",
				}),
			],
		}),
	],
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Host Grotesk",
			cssVariable: "--font-sans",
			weights: ["400 700"],
			styles: ["normal"],
			fallbacks: ["sans-serif"],
		},
		{
			provider: fontProviders.google(),
			name: "Fragment Mono",
			cssVariable: "--font-mono",
			weights: [400],
			styles: ["normal"],
			fallbacks: ["monospace"],
		},
	],
	devToolbar: { enabled: false },
});
