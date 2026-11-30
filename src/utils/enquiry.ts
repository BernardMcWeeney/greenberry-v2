export const ENQUIRY_PATH = "/api/enquiry";
export const ENQUIRY_SERVICES = {
	business: "Business website",
	club: "Club or community website",
	parish: "Parish or church website",
	school: "School website",
	care: "Care for an existing website",
	other: "Something else",
} as const;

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
