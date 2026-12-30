import { getEmDashCollection } from "emdash";
import type { Pricing } from "../../emdash-env";
import { carePricing, mailboxRate, priceLabel, unitRateLabel } from "./pricing";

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

export function servicePriceLabel(slug: string, rates?: Pricing) {
	const unitRate = slug === "email" ? mailboxRate(rates) : undefined;
	return unitRate ? unitRateLabel(unitRate) : priceLabel(slug === "care" ? carePricing(rates) : undefined);
}

export function getServices() {
	return getEmDashCollection("services", { status: "published", orderBy: { created_at: "asc" } });
}
