import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware(({ request, url, redirect }, next) => {
	if (request.method !== "GET" && request.method !== "HEAD") return next();
	if (url.pathname.startsWith("/_emdash/")) return next();

	const path = url.pathname.replace(/\/+$/, "") || "/";
	const isWww = url.hostname === "www.greenberry.ie";
	if (path === url.pathname && !isWww) return next();

	const destination = new URL(url);
	destination.pathname = path;
	if (isWww) {
		destination.protocol = "https:";
		destination.hostname = "greenberry.ie";
		destination.port = "";
	}
	return redirect(destination.href, 301);
});
