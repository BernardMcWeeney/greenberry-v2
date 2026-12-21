import { EmDashWorker, handleRoomUpgrade, EmDashRoom, EmDashRoomSite, PluginBridge } from "@emdash-cms/cloudflare/worker";
import { authorizeSetup } from "./setup-access";

export { EmDashRoom, EmDashRoomSite, PluginBridge };

export default class extends EmDashWorker {
	override async fetch(request: Request) {
		const upgrade = handleRoomUpgrade(request, this.env);
		if (upgrade) return upgrade;
		const setup = authorizeSetup(request, process.env.GREENBERRY_SETUP_PASSWORD);
		if (setup instanceof Response) return setup;

		const response = await super.fetch(request);
		if (!setup) return response;

		const headers = new Headers(response.headers);
		headers.append("Set-Cookie", setup);
		headers.set("Cache-Control", "no-store");
		return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
	}
}
