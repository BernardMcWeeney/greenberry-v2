export type SuiteKey = "parish" | "club" | "school" | "business";
export type Plan = { key: string; name: string; description: string; features: readonly string[] };
export type PricedPlan = Plan & { monthly: number };
export type UnitRate = { amount: number; unit: string };

export const mailboxRate = { amount: 6, unit: "mailbox" } as const satisfies UnitRate;

// The rates currently published by Greenberry on /plans and /care.
const suiteRates = {
	parish: { setup: 1500, monthly: [30, 40, 50] },
	club: { setup: 1200, monthly: [30, 40, 50] },
	school: { setup: 1000, monthly: [30, 40, 50] },
	business: { setup: 2000, monthly: [79, 130, 230] },
} as const satisfies Record<SuiteKey, { setup: number; monthly: readonly [number, number, number] }>;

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

export const careSetup = 199;
export const carePlans = [
	{
		key: "care-basic", name: "Care Basic", monthly: 40, description: "For sites that change occasionally.",
		features: ["Monthly WordPress security updates", "Daily backups with 30-day retention", "Uptime monitoring and 1 support ticket a month"],
	},
	{
		key: "care-plus", name: "Care Plus", monthly: 50, description: "For active sites that need regular attention.",
		features: ["Fortnightly security updates", "Daily backups with 60-day retention", "Monthly health report and 3 support tickets a month"],
	},
	{
		key: "care-pro", name: "Care Pro", monthly: 60, description: "For websites your organisation relies on daily.",
		features: ["Weekly security updates and advanced protection", "Real-time backups with 90-day retention", "Staging and unlimited support tickets"],
	},
] as const satisfies readonly PricedPlan[];

const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const euros = (amount: number) => euro.format(amount);
export const unitRateLabel = ({ amount, unit }: UnitRate) => `${euros(amount)} per ${unit}`;

export function suitePricing(key: SuiteKey) {
	const { setup, monthly } = suiteRates[key];
	return {
		setup,
		from: monthly[0],
		plans: websitePlans.map((plan, index) => ({ ...plan, monthly: monthly[index as 0 | 1 | 2] })),
	};
}

export function enquiryPlan(service: string | null | undefined, plan: string | null) {
	const options = service === "care" ? carePlans : service && Object.hasOwn(suiteRates, service) ? websitePlans : [];
	return options.find((option) => option.key === plan)?.name;
}
