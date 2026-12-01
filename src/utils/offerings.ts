import { euros, suitePricing, type SuiteKey } from "./pricing";

export interface Artwork {
	src: string;
	thumbnail?: string;
	thumbnailWidth?: number;
	alt: string;
	width: number;
	height: number;
}

function screenshot(key: string, file: string, alt: string, height: number, width = 1320): Artwork {
	return { src: `/images/work/${file}.webp`, thumbnail: `/images/previews/${key}.webp`, alt, width, height };
}

export const meathImage: Artwork = {
	src: "/images/greenberry-meath.webp", thumbnail: "/images/greenberry-meath-small.webp", thumbnailWidth: 720,
	alt: "Newgrange passage tomb in the Boyne Valley, County Meath, at sunset", width: 1440, height: 809,
};

export const businessPreview = screenshot("business", "cudden-preconstruction-desktop", "Cudden Preconstruction website with its services and construction photography", 900, 1440);
export const businessMobile: Artwork = {
	src: "/images/work/cudden-preconstruction-mobile.webp", alt: "Cudden Preconstruction website on a mobile screen", width: 390, height: 654,
};

export interface Feature { title: string; text: string }
export interface Question { question: string; answer: string }
interface Offering {
	key: string;
	slug: string;
	title: string;
	heading: string;
	seoTitle: string;
	intro: string;
	description: string;
	art: Artwork;
	project: string;
	client: string;
	domain?: string;
	benefits: readonly Feature[];
	questions: readonly Question[];
}

export const suites = [
	{
		key: "parish", slug: "parish-websites", title: "Parishes", heading: "Parish websites that bring people together.", seoTitle: "Managed Parish Websites in Ireland",
		intro: "Give parishioners one place for Mass times, newsletters and parish news. Greenberry builds the site, shows your team how to use it and looks after it from there.",
		description: "Mass times, parish notices, livestreams and online giving in one place.",
		project: "duleek-bellewstown-parish", client: "Duleek & Bellewstown Parish", domain: "duleekbellewstownparish.com",
		art: screenshot("parish", "duleek-bellewstown-parish-1", "Duleek and Bellewstown parish website showing the parish church and Mass information", 649),
		benefits: [
			{ title: "Mass times and parish notices", text: "Make regular and seasonal Mass times, locations and weekly newsletters easy to find on a phone." },
			{ title: "Livestreams and online giving", text: "Bring your existing livestream and donations links into the same site, alongside daily readings where helpful." },
			{ title: "Simple to hand over", text: "Keep the content your parish needs, show office staff how to update it and get help when anything changes." },
		],
		questions: [
			{ question: "Can we move our existing parish website?", answer: "Yes. We review what you want to keep, migrate agreed pages and newsletters, and plan redirects for links people already use." },
			{ question: "Can the parish office update Mass times?", answer: "Yes. We set up simple ways for parish staff to update times, publish notices and add newsletters, and show your team how to use them." },
		],
	},
	{
		key: "club", slug: "club-websites", title: "GAA Clubs", heading: "A home for your GAA club, on and off the pitch.", seoTitle: "Managed GAA Club Websites in Ireland",
		intro: "Keep fixtures, results, membership and club news in one place. Give volunteers a website they can update between training and match day.",
		description: "Fixtures, results and membership, easy to find on match day.",
		project: "issc-vancouver", client: "ISSC Vancouver GAA", domain: "isscvancouver.com",
		art: screenshot("club", "issc-vancouver-1", "ISSC Vancouver GAA website showing club teams and sports navigation", 660),
		benefits: [
			{ title: "Match-day information", text: "Make fixtures, results and team pages quick to find for players, parents and supporters." },
			{ title: "Membership and sponsors", text: "Connect the club’s sign-up system and give sponsors, contacts and facilities a clear place on the site." },
			{ title: "Built for volunteers", text: "Publish notices and photos without waiting on a developer. Hosting, backups and software updates are managed for you." },
		],
		questions: [
			{ question: "Can we keep our existing membership platform?", answer: "Yes. We can connect the signup and payment links your club already uses, or scope a new arrangement with your committee." },
			{ question: "Who can post fixtures and club news?", answer: "Your club chooses who can edit the site. We show your volunteers where to add fixtures, results and articles." },
		],
	},
	{
		key: "school", slug: "school-websites", title: "Schools", heading: "A school website that keeps families in the loop.", seoTitle: "Managed School Websites in Ireland",
		intro: "Give families a clear place for enrolment, calendars, policies and school news. Give staff a straightforward way to update it.",
		description: "Enrolment, calendars, policies and school news for busy families.",
		project: "mount-hanover-ns", client: "Mount Hanover National School", domain: "mounthanoverns.ie",
		art: screenshot("school", "mount-hanover-ns-1", "Mount Hanover National School website with the school building and parent navigation", 666),
		benefits: [
			{ title: "Information parents need", text: "Keep calendars, holidays, policies and contact details where families can find them on any device." },
			{ title: "Clear enrolment steps", text: "Organise application dates, documents and links, with an online form where that fits your admissions process." },
			{ title: "Easy updates for staff", text: "Move agreed content across, learn how to publish news and rely on Greenberry for hosting, updates and support." },
		],
		questions: [
			{ question: "Can staff publish updates without technical help?", answer: "Yes. We walk your team through publishing news and adding documents, and you can contact us when you need support." },
			{ question: "Can we keep our enrolment process?", answer: "Yes. We can present your existing steps clearly, link to forms you already use or discuss a form that matches how your school handles applications." },
		],
	},
	{
		key: "business", slug: "business-websites", title: "Businesses", heading: "Business websites built to earn enquiries.", seoTitle: "Managed Business Web Design in Ireland",
		intro: "Show customers what you do, where you work and why they should get in touch. We build the site and keep it fast, secure and looked after.",
		description: "Show your best work, get found locally and turn visits into enquiries.",
		project: "cudden-preconstruction", client: "Cudden Preconstruction", domain: "cuddenpreconstruction.ie", art: businessPreview,
		benefits: [
			{ title: "Services people can understand", text: "Give each service a clear page with your work, locations and the information a customer needs before calling." },
			{ title: "Enquiries and bookings", text: "Route website enquiries to the right inbox and connect your booking calendar or other tools where useful." },
			{ title: "A foundation for local search", text: "Build a clear site structure, write descriptive page titles and preserve important links when replacing an older site." },
		],
		questions: [
			{ question: "Can you redesign an existing business website?", answer: "Yes. We review your current site and agree what to carry over, from page content and project images to important inbound links." },
			{ question: "Can the website connect to my booking or enquiry tools?", answer: "Yes. We’ll review your workflow and recommend a suitable connection for your booking calendar, email inbox or CRM." },
		],
	},
] as const satisfies readonly (Offering & { key: SuiteKey })[];

export const suiteLinks = suites.map(({ slug, title }) => ({ href: `/suites/${slug}`, title }));

export const suiteCards = suites.map((suite) => {
	const pricing = suitePricing(suite.key);
	return { ...suite, href: `/suites/${suite.slug}`, price: `${euros(pricing.setup)} setup · from ${euros(pricing.from)}/month` };
});
