import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { ENQUIRY_MESSAGES, getEnquiryOptions, type EnquiryStatus } from "../../utils/enquiry";

const maxBodyBytes = 32_768;
const emailPattern = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

async function readForm(request: Request): Promise<URLSearchParams | undefined> {
	if (Number(request.headers.get("Content-Length")) > maxBodyBytes || !request.body) return;
	const reader = request.body.getReader();
	const decoder = new TextDecoder();
	let length = 0;
	let text = "";
	try {
		while (true) {
			const { value, done } = await reader.read();
			if (done) return new URLSearchParams(text + decoder.decode());
			length += value.byteLength;
			if (length > maxBodyBytes) {
				await reader.cancel();
				return;
			}
			text += decoder.decode(value, { stream: true });
		}
	} finally {
		reader.releaseLock();
	}
}

export const POST: APIRoute = async ({ request, url }) => {
	const json = request.headers.get("Accept")?.includes("application/json");
	const reply = (result: EnquiryStatus, status: number) => {
		const headers = new Headers({ "Cache-Control": "no-store" });
		if (status === 429) headers.set("Retry-After", "60");
		if (json) return Response.json({ message: ENQUIRY_MESSAGES[result] }, { status, headers });
		headers.set("Location", `/contact?enquiry=${result}#enquiry`);
		return new Response(null, { status: 303, headers });
	};

	if (request.headers.get("Origin") !== url.origin) return reply("invalid", 403);
	const contentType = request.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase();
	if (contentType !== "application/x-www-form-urlencoded") return reply("invalid", 415);

	try {
		const form = await readForm(request);
		if (!form) return reply("invalid", 400);
		if (form.get("company_website")) return reply("sent", 200);

		const name = form.get("name")?.trim() ?? "";
		const email = form.get("email")?.trim() ?? "";
		const organisation = form.get("organisation")?.trim() ?? "";
		const phone = form.get("phone")?.trim() ?? "";
		const requested = form.get("service") ?? "";
		const message = form.get("message")?.trim() ?? "";
		if (!name || name.length > 100 || email.length > 254 || !emailPattern.test(email) ||
			organisation.length > 120 || phone.length > 40 || !requested ||
			message.length < 10 || message.length > 2500) {
			return reply("invalid", 400);
		}
		const { options, error } = await getEnquiryOptions();
		const service = options.get(requested);
		if (!service) return error ? reply("unavailable", 503) : reply("invalid", 400);

		const key = request.headers.get("CF-Connecting-IP") || "anonymous";
		const { success } = await env.ENQUIRY_LIMIT.limit({ key });
		if (!success) return reply("limited", 429);

		await env.EMAIL.send({
			to: "office@greenberry.ie",
			from: { email: "cms@notify.greenberry.ie", name: "Greenberry" },
			replyTo: email,
			subject: `Greenberry website enquiry – ${service}`,
			text: [
				`Name: ${name}`,
				`Email: ${email}`,
				organisation && `Organisation: ${organisation}`,
				phone && `Phone: ${phone}`,
				`Interested in: ${service}`,
			].filter(Boolean).join("\n") + "\n\n" + message,
		});
		return reply("sent", 200);
	} catch (error) {
		console.error("Greenberry enquiry delivery failed", error instanceof Error ? error.name : "unknown error");
		return reply("unavailable", 503);
	}
};
