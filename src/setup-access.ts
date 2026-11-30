import { createHash, timingSafeEqual } from "node:crypto";

const setupCookie = "greenberry_setup";

function digest(value: string) {
	return createHash("sha256").update(value).digest();
}

export function authorizeSetup(
	request: Request,
	password: string | undefined,
): Response | string | undefined {
	if (!password) return;

	const path = new URL(request.url).pathname
		.replace(/%([0-9a-f]{2})/gi, (_, byte) => String.fromCharCode(Number.parseInt(byte, 16)))
		.replace(/\/+$/, "");
	const protectedPath = ["/_emdash/admin/setup", "/_emdash/api/setup"].some(
		(prefix) => path === prefix || path.startsWith(`${prefix}/`),
	);
	if (!protectedPath) return;

	const cookieValue = digest(`greenberry-setup-cookie:${password}`).toString("hex");
	const cookie = request.headers.get("Cookie")?.split(/;\s*/).find(
		(field) => field.startsWith(`${setupCookie}=`),
	);
	if (cookie && timingSafeEqual(digest(cookie), digest(`${setupCookie}=${cookieValue}`))) {
		return;
	}

	const authorization = request.headers.get("Authorization");
	const expected = `Basic ${btoa(`greenberry:${password}`)}`;
	if (authorization && timingSafeEqual(digest(authorization), digest(expected))) {
		return `${setupCookie}=${cookieValue}; Path=/_emdash/; Secure; HttpOnly; SameSite=Strict; Max-Age=3600`;
	}

	return new Response("The Greenberry CMS setup requires the owner’s setup password.", {
		status: 401,
		headers: {
			"Cache-Control": "no-store",
			"WWW-Authenticate": 'Basic realm="Greenberry CMS setup", charset="UTF-8"',
		},
	});
}
