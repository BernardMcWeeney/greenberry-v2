import { getServices } from "./services";

export const ENQUIRY_PATH = "/api/enquiry";
const websiteOptions = {
	business: "Business website",
	club: "GAA club website",
	parish: "Parish or church website",
	school: "School website",
} as const;

export function serviceEnquiryValue(slug: string): string {
	// Keep website suite and service choices distinct if an editor uses the same slug.
	return slug === "other" || Object.hasOwn(websiteOptions, slug) ? `service:${slug}` : slug;
}

export async function getEnquiryOptions() {
	const { entries, error, cacheHint } = await getServices();
	const options = new Map<string, string>(Object.entries(websiteOptions));
	for (const { id, data } of entries) options.set(serviceEnquiryValue(id), data.title.replace(/\s+/g, " ").trim());
	options.set("other", "Something else");
	return { options, error, cacheHint };
}

export const ENQUIRY_MESSAGES = {
	sent: "Thanks for getting in touch. Greenberry will reply by email.",
	invalid: "Please check your name, email and project details and try again.",
	limited: "Please wait a minute before sending another enquiry.",
	unavailable: "Your enquiry couldn’t be sent. Try again or email office@greenberry.ie.",
} as const;

export type EnquiryStatus = keyof typeof ENQUIRY_MESSAGES;

export function enquiryMessage(code: string | null): string | undefined {
	if (code && Object.hasOwn(ENQUIRY_MESSAGES, code)) return ENQUIRY_MESSAGES[code as EnquiryStatus];
}
