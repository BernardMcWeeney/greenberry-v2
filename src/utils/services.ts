import { getEmDashCollection } from "emdash";
import { carePlans, careSetup, euros, mailboxRate, unitRateLabel } from "./pricing";

const servicePresentation = {
	care: { icon: "care", seoTitle: "WordPress Website Care Plans in Ireland", browserPreview: true, priceNote: undefined },
	email: { icon: "email", seoTitle: "Business Email Setup & Migration in Ireland", browserPreview: true, priceNote: undefined },
	seo: { icon: "seo", seoTitle: "Technical & Local SEO Services in Ireland", browserPreview: true,
		priceNote: "Send us your URL and search goals. We’ll scope the review and any implementation before you commit." },
	brand: { icon: "brand", seoTitle: "Brand Identity & Digital Design in Ireland", browserPreview: false,
		priceNote: "We quote once we know whether you need a new identity, a refresh or a set of assets for a specific project." },
} as const;

export type ExistingService = keyof typeof servicePresentation;
export const legacyServiceSlugs = new Set(Object.keys(servicePresentation));

export function getServicePresentation(slug: string) {
	return Object.hasOwn(servicePresentation, slug) ? servicePresentation[slug as ExistingService] : undefined;
}

export function servicePriceLabel(slug: string) {
	if (slug === "care") return `${euros(careSetup)} onboarding · from ${euros(carePlans[0].monthly)}/month`;
	if (slug === "email") return unitRateLabel(mailboxRate);
	return "Pricing by scope";
}

export function getServices() {
	return getEmDashCollection("services", { status: "published", orderBy: { created_at: "asc" } });
}
