import handler, { EmDashRoom, EmDashRoomSite, PluginBridge } from "@emdash-cms/cloudflare/worker";
import { authorizeSetup } from "./setup-access";

export { EmDashRoom, EmDashRoomSite, PluginBridge };

export default {
	...handler,
	async fetch(request, env, ctx) {
		const setup = authorizeSetup(request, process.env.GREENBERRY_SETUP_PASSWORD);
		if (setup instanceof Response) return setup;

		const response = await handler.fetch(request, env, ctx);
		if (!setup) return response;

		const headers = new Headers(response.headers);
		headers.append("Set-Cookie", setup);
		headers.set("Cache-Control", "no-store");
		return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
	},
} satisfies ExportedHandler;
