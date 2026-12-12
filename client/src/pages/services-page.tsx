import { NavLink } from "react-router";

import { ArrowUpRightIcon, BriefcaseIcon, CarIcon, GlobeIcon, WalletIcon } from "../components/ui/site-icon";
import { FaqSection } from "../components/ui/faq-section";
import { buildFaqJsonLd, usePageSeo, type FaqItem } from "../modules/seo/seo";

interface ServiceCard {
    title: string;
    description: string;
    Icon: typeof CarIcon;
    className: string;
    to?: string;
}

const serviceCards: ServiceCard[] = [
    {
        title: "Yachts & Automobiles",
        description: "Direct sourcing and support for selected automobile and yacht inquiries.",
        Icon: CarIcon,
        className: "lg:col-span-7",
        to: "/inventory"
    },
    {
        title: "Business Development",
        description: "Business guidance and support around selected commercial opportunities.",
        Icon: BriefcaseIcon,
        className: "lg:col-span-5",
        to: "/contact"
    },
    {
        title: "Finance & Loans",
        description: "Finance support for home, business, personal, car and yacht requests.",
        Icon: WalletIcon,
        className: "lg:col-span-5",
        to: "/finance"
    },
    {
        title: "Visa & PR Support",
        description: "Visa, employment pass, PR and foreign business setup support.",
        Icon: GlobeIcon,
        className: "lg:col-span-7",
        to: "/contact"
    },
    {
        title: "Swimming Coaching and Fitness Training",
        description: "Competitive swimming, beginner swimming sessions, model personal training and regular personal training.",
        Icon: BriefcaseIcon,
        className: "lg:col-span-12",
        to: "/fitness"
    }
] as const;

const serviceFaqs: FaqItem[] = [
    {
        question: "What can Robarol source for me?",
        answer:
            "Robarol provides direct sourcing and support for selected automobiles and yachts. You can browse current listings on this website, or send an inquiry describing what you are looking for."
    },
    {
        question: "Can Robarol help with finance for a purchase?",
        answer:
            "Yes. Robarol offers finance and loan support for selected home, business, personal, car, and yacht requests. Start with the finance page or send an inquiry with the listing or loan type you have in mind."
    },
    {
        question: "Do you support foreigners with visas and business setup?",
        answer:
            "Robarol supports foreigners with visa, employment pass, PR, and foreign business setup inquiries. Send your situation and goals through the contact page so Robarol can guide the next step."
    },
    {
        question: "How do I start an inquiry?",
        answer:
            "Use the contact form, WhatsApp, or phone details on the contact page. Include the listing name for a specific car or yacht, or a short description of the support you need."
    }
];

export function ServicesPage() {
    usePageSeo({
        title: "Services — Yachts, Automobiles, Finance & Visa Support | Robarol",
        description:
            "Direct sourcing and support for automobile and yacht inquiries, plus business development, finance and loans, and visa support for foreigners in Singapore.",
        path: "/services",
        jsonLd: buildFaqJsonLd(serviceFaqs)
    });

    return (
        <>
            <section className="pt-2.5 sm:pt-4">
                <div className="mx-auto w-[min(1120px,calc(100%-1rem))] sm:w-[min(1120px,calc(100%-1.5rem))]">
                    <div className="max-w-[42rem]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                            Support
                        </p>
                        <h1 className="font-hero-display mt-2 text-[1.65rem] leading-[1.02] text-slate-950 sm:text-[2.3rem] lg:text-[2.85rem]">
                            Sourcing and follow-through.
                        </h1>
                        <p className="mt-3 max-w-[36rem] text-sm leading-6 text-slate-600 sm:text-[0.98rem] sm:leading-7">
                            Direct sourcing and support for selected automobile, yacht, business and fitness inquiries.
                        </p>
                        <div className="mt-5">
                            <NavLink
                                to="/contact"
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#b54f32] px-5 py-3 text-sm font-semibold !text-white shadow-[0_12px_26px_rgba(181,79,50,0.18)] transition duration-300 ease-out hover:-translate-y-0.5 hover:brightness-[0.97] hover:!text-white"
                            >
                                Send Inquiry
                                <ArrowUpRightIcon className="h-4 w-4" />
                            </NavLink>
                        </div>
                    </div>
                </div>
            </section>

            <section className="pb-8 pt-5 sm:pb-12 sm:pt-6">
                <div className="mx-auto w-[min(1120px,calc(100%-1rem))] sm:w-[min(1120px,calc(100%-1.5rem))]">
                    <div className="grid gap-4 lg:grid-cols-12">
                        {serviceCards.map(({ title, description, Icon, className, to }) => (
                            <article
                                key={title}
                                className={[
                                    "rounded-[1.45rem] border border-stone-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(249,246,240,0.94))] p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(15,23,42,0.07)] sm:p-6",
                                    className
                                ].join(" ")}
                            >
                                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200/80 bg-white/84 text-stone-400">
                                    <Icon className="h-[1.125rem] w-[1.125rem]" />
                                </span>
                                <h2 className="font-hero-display mt-5 text-[1.2rem] leading-tight text-slate-950 sm:text-[1.35rem]">
                                    {title}
                                </h2>
                                <p className="mt-2.5 max-w-[32ch] text-sm leading-6 text-slate-600">
                                    {description}
                                </p>
                                {to && title !== "Swimming Coaching and Fitness Training" ? (
                                    <div className="mt-4">
                                        <NavLink
                                            to={to}
                                            className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition duration-300 ease-out hover:-translate-y-0.5 hover:border-slate-950 hover:bg-stone-50"
                                        >
                                            {title === "Yachts & Automobiles" ? "View Listings" : title === "Finance & Loans" ? "Finance Support" : "Send Inquiry"}
                                            <ArrowUpRightIcon className="h-4 w-4" />
                                        </NavLink>
                                    </div>
                                ) : null}
                                {title === "Swimming Coaching and Fitness Training" ? (
                                    <>
                                        <div className="mt-4 flex flex-wrap gap-2">
                                            {[
                                                "Competitive swimming: $250/hr",
                                                "Beginner swimming: $350 for 5 sessions",
                                                "Model personal training: $200/hr",
                                                "Regular personal training: $90/hr"
                                            ].map((rate) => (
                                                <span
                                                    key={rate}
                                                    className="rounded-full border border-stone-200 bg-white/80 px-3 py-1.5 text-[12px] font-medium text-slate-700"
                                                >
                                                    {rate}
                                                </span>
                                            ))}
                                        </div>
                                        {to ? (
                                            <div className="mt-5">
                                                <NavLink
                                                    to={to}
                                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition duration-300 ease-out hover:-translate-y-0.5 hover:border-slate-950 hover:bg-stone-50"
                                                >
                                                    View Fitness Page
                                                    <ArrowUpRightIcon className="h-4 w-4" />
                                                </NavLink>
                                            </div>
                                        ) : null}
                                    </>
                                ) : null}
                            </article>
                        ))}
                    </div>

                    <div className="mt-5 flex flex-col gap-3 rounded-[1.3rem] border border-stone-200/80 bg-white/72 px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                                Concierge Support
                            </p>
                            <p className="mt-1 text-sm leading-6 text-slate-600">
                                Need a direct starting point for a selected inquiry?
                            </p>
                        </div>
                        <NavLink
                            to="/contact"
                            className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition duration-300 ease-out hover:-translate-y-0.5 hover:border-slate-950 hover:bg-stone-50"
                        >
                            Contact Robarol
                        </NavLink>
                    </div>

                    <FaqSection items={serviceFaqs} />
                </div>
            </section>
        </>
    );
}
