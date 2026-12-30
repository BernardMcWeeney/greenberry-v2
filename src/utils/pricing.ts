import { getEmDashEntry } from "emdash";
import type { Pricing } from "../../emdash-env";

const suiteKeys = ["parish", "club", "school", "business"] as const;
export type SuiteKey = (typeof suiteKeys)[number];
export type Plan = { key: string; name: string; description: string; features: readonly string[] };
export type PricedPlan = Plan & { monthly: number };
export type UnitRate = { amount: number; unit: string };
export type PlanPricing = {
	setup: number;
	setupLabel: "setup" | "onboarding";
	from: number;
	plans: readonly PricedPlan[];
};

export const websitePlans = [
	{
		key: "launch", name: "Launch", description: "Hosting and essential care from day one.",
		features: ["Managed hosting and SSL", "Daily backups and uptime monitoring", "Core CMS updates and basic on-page SEO"],
	},
	{
		key: "grow", name: "Grow", description: "Monthly attention for a site you update regularly.",
		features: ["Everything in Launch", "Monthly maintenance and health checks", "Image optimisation and speed reporting"],
	},
	{
		key: "pro", name: "Pro", description: "More frequent checks and hands-on support.",
		features: ["Everything in Grow", "Weekly maintenance and security checks", "Staging site and priority support"],
	},
] as const satisfies readonly [Plan, Plan, Plan];

const carePlans = [
	{
		key: "care-basic", name: "Care Basic", field: "care_basic", description: "For sites that change occasionally.",
		features: ["Monthly WordPress security updates", "Daily backups with 30-day retention", "Uptime monitoring and 1 support ticket a month"],
	},
	{
		key: "care-plus", name: "Care Plus", field: "care_plus", description: "For active sites that need regular attention.",
		features: ["Fortnightly security updates", "Daily backups with 60-day retention", "Monthly health report and 3 support tickets a month"],
	},
	{
		key: "care-pro", name: "Care Pro", field: "care_pro", description: "For websites your organisation relies on daily.",
		features: ["Weekly security updates and advanced protection", "Real-time backups with 90-day retention", "Staging and unlimited support tickets"],
	},
] as const;

const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", trailingZeroDisplay: "stripIfInteger" });
export const euros = (amount: number) => euro.format(amount);
export const unitRateLabel = ({ amount, unit }: UnitRate) => `${euros(amount)} per ${unit}`;

// EmDash shares the entry within the request, including both homepage grids.
export async function getPricing() {
	const { entry, error, cacheHint } = await getEmDashEntry("pricing", "site-prices");
	if (error) console.error("Could not load site prices", error);
	return {
		rates: entry?.data,
		cacheHint: cacheHint ?? { tags: ["pricing"] },
	};
}

const validAmount = (value: number) => Number.isFinite(value) && value >= 0;

function planPricing(setup: number, setupLabel: PlanPricing["setupLabel"], plans: PricedPlan[]): PlanPricing | undefined {
	if (!validAmount(setup) || !plans.every((plan) => validAmount(plan.monthly))) return;
	return { setup, setupLabel, plans, from: Math.min(...plans.map((plan) => plan.monthly)) };
}

export function suitePricing(rates: Pricing | undefined, key: SuiteKey) {
	if (!rates) return;
	return planPricing(rates[`${key}_setup`], "setup",
		websitePlans.map((plan) => ({ ...plan, monthly: rates[`${key}_${plan.key}`] })));
}

export function carePricing(rates: Pricing | undefined) {
	if (!rates) return;
	return planPricing(rates.care_onboarding, "onboarding",
		carePlans.map(({ field, ...plan }) => ({ ...plan, monthly: rates[field] })));
}

export function mailboxRate(rates: Pricing | undefined): UnitRate | undefined {
	if (rates && validAmount(rates.email_mailbox)) return { amount: rates.email_mailbox, unit: "mailbox" };
}

export function priceLabel(pricing?: PlanPricing) {
	return pricing ? `${euros(pricing.setup)} ${pricing.setupLabel} · from ${euros(pricing.from)}/month` : "Pricing by scope";
}

export function enquiryPlan(service: string | null | undefined, plan: string | null) {
	const options = service === "care" ? carePlans : suiteKeys.some((key) => key === service) ? websitePlans : [];
	return options.find((option) => option.key === plan)?.name;
}
