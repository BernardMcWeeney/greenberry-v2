import type { MediaValue } from "emdash";

// Older Greenberry databases may still contain page layouts and project details.
export interface PageLayoutPortfolioStatementBlock {
	_type: "portfolio_statement";
	_version: 1;
	_key: string;
	text: string;
	label?: string | null;
}

export interface PageLayoutPortfolioSelectedWorkBlock {
	_type: "portfolio_selected_work";
	_version: 1;
	_key: string;
	heading: string;
}

export interface PageLayoutPortfolioClientsBlock {
	_type: "portfolio_clients";
	_version: 1;
	_key: string;
	heading: string;
	clients: { name: string }[];
}

export interface PageLayoutPortfolioContactBlock {
	_type: "portfolio_contact";
	_version: 1;
	_key: string;
	heading: string;
	label?: string | null;
	intro?: string | null;
	email: string;
	email_label?: string | null;
	details?: { label: string; text: string; note?: string | null }[] | null;
	show_enquiry?: boolean | null;
	form_heading?: string | null;
	form_intro?: string | null;
	phone?: string | null;
}

export interface PageLayoutAgencyHeroBlock {
	_type: "agency_hero";
	_version: 1;
	_key: string;
	label?: string | null;
	heading: string;
	accent?: string | null;
	intro: string;
	primary_label?: string | null;
	primary_url?: string | null;
	secondary_label?: string | null;
	secondary_url?: string | null;
	artwork?: MediaValue | null;
	audience?: string | null;
	trust_label?: string | null;
	trust_url?: string | null;
	showcase_title?: string | null;
	showcase_tagline?: string | null;
	caption?: string | null;
	case_study_url?: string | null;
	mobile_artwork?: MediaValue | null;
}

export interface PageLayoutAgencyServicesBlock {
	_type: "agency_services";
	_version: 1;
	_key: string;
	label?: string | null;
	heading: string;
	intro?: string | null;
	items: {
		title: string;
		description: string;
		url?: string | null;
		image?: MediaValue | null;
		image_caption?: string | null;
		monthly?: string | null;
		setup?: string | null;
		price_label?: string | null;
		features?: string | null;
	}[];
	link_label?: string | null;
	link_url?: string | null;
}

export interface PageLayoutAgencyTestimonialsBlock {
	_type: "agency_testimonials";
	_version: 1;
	_key: string;
	label?: string | null;
	heading: string;
	reviews_label?: string | null;
	reviews_url?: string | null;
	items: {
		quote: string;
		excerpt?: string | null;
		name: string;
		role?: string | null;
		organisation?: string | null;
		portrait?: MediaValue | null;
		project_url?: string | null;
		website?: string | null;
	}[];
}

export interface PageLayoutAgencyProcessBlock {
	_type: "agency_process";
	_version: 1;
	_key: string;
	label?: string | null;
	heading: string;
	intro?: string | null;
	link_label?: string | null;
	link_url?: string | null;
	steps: { title: string; description: string }[];
}

export type PageLayoutBlock =
	| PageLayoutPortfolioStatementBlock
	| PageLayoutPortfolioSelectedWorkBlock
	| PageLayoutPortfolioClientsBlock
	| PageLayoutPortfolioContactBlock
	| PageLayoutAgencyHeroBlock
	| PageLayoutAgencyServicesBlock
	| PageLayoutAgencyTestimonialsBlock
	| PageLayoutAgencyProcessBlock;

export interface LegacyPageFields {
	layout?: PageLayoutBlock[];
}

export interface LegacyProjectFields {
	client?: string;
	year?: string;
	gallery?: { image: MediaValue; caption?: string | null }[];
}
