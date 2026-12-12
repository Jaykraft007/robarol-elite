import { NavLink } from "react-router";

import { ArrowUpRightIcon, BriefcaseIcon, CarIcon, PropertyIcon, WalletIcon } from "../components/ui/site-icon";
import { FaqSection } from "../components/ui/faq-section";
import { buildFaqJsonLd, usePageSeo, type FaqItem } from "../modules/seo/seo";

const financeCards = [
    {
        title: "Home Loans",
        description: "Support for selected home loan inquiries and next-step guidance.",
        Icon: PropertyIcon
    },
    {
        title: "Business & Personal Loans",
        description: "A direct route for business and personal finance discussions.",
        Icon: BriefcaseIcon
    },
    {
        title: "Cars & Yachts Loans",
        description: "Finance support for selected automobile and yacht purchases.",
        Icon: CarIcon
    }
] as const;

const financeFaqs: FaqItem[] = [
    {
        question: "Can Robarol help finance a car or yacht I buy from Robarol?",
        answer:
            "Yes. Robarol provides finance support for selected automobile and yacht purchases, including listings shown on this website. Send an inquiry with the listing you want, and Robarol will guide the next steps."
    },
    {
        question: "What should I prepare for a finance inquiry?",
        answer:
            "Share the listing or loan type, the loan amount or tenure you have in mind if you know it, and your contact details. A lender will normally ask for identification and income documents before approving a loan, and final approval always depends on the lender."
    },
    {
        question: "Do you support home, business, and personal loans?",
        answer:
            "Robarol offers support for selected home loan, business loan, and personal loan inquiries, as well as car and yacht loans. Describe the type of financing you need when you send your inquiry."
    },
    {
        question: "How do I start a finance inquiry?",
        answer:
            "Use the contact form, WhatsApp, or phone on the contact page. Mention the listing name for a car or yacht purchase, or the loan type and amount you are asking about."
    }
];

export function FinancePage() {
    usePageSeo({
        title: "Car & Yacht Loans in Singapore | Finance Support | Robarol",
        description:
            "Finance support for selected automobile, yacht, property, business and personal loan inquiries in Singapore. Start a direct finance inquiry with Robarol.",
        path: "/finance",
        jsonLd: buildFaqJsonLd(financeFaqs)
    });

    return (
        <>
            <section className="pt-2.5 sm:pt-4">
                <div className="mx-auto w-[min(1120px,calc(100%-1rem))] sm:w-[min(1120px,calc(100%-1.5rem))]">
                    <div className="max-w-[42rem]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                            Finance Support
                        </p>
                        <h1 className="font-hero-display mt-2 text-[1.65rem] leading-[1.02] text-slate-950 sm:text-[2.3rem] lg:text-[2.85rem]">
                            Start a finance inquiry.
                        </h1>
                        <p className="mt-3 max-w-[36rem] text-sm leading-6 text-slate-600 sm:text-[0.98rem] sm:leading-7">
                            Finance support for selected automobile, property and business inquiries.
                        </p>
                        <div className="mt-5">
                            <NavLink
                                to="/contact"
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#b54f32] px-5 py-3 text-sm font-semibold !text-white shadow-[0_12px_26px_rgba(181,79,50,0.18)] transition duration-300 ease-out hover:-translate-y-0.5 hover:brightness-[0.97] hover:!text-white"
                            >
                                Start Inquiry
                                <ArrowUpRightIcon className="h-4 w-4" />
                            </NavLink>
                        </div>
                    </div>
                </div>
            </section>

            <section className="pb-8 pt-5 sm:pb-12 sm:pt-6">
                <div className="mx-auto w-[min(1120px,calc(100%-1rem))] sm:w-[min(1120px,calc(100%-1.5rem))]">
                    <div className="grid gap-4 lg:grid-cols-12">
                        <article className="rounded-[1.5rem] border border-stone-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(249,246,240,0.95))] p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(15,23,42,0.07)] sm:p-6 lg:col-span-7">
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200/80 bg-white/84 text-stone-400">
                                <WalletIcon className="h-[1.125rem] w-[1.125rem]" />
                            </span>
                            <h2 className="font-hero-display mt-5 text-[1.22rem] leading-tight text-slate-950 sm:text-[1.4rem]">
                                {financeCards[0].title}
                            </h2>
                            <p className="mt-2.5 max-w-[32ch] text-sm leading-6 text-slate-600">
                                {financeCards[0].description}
                            </p>
                        </article>

                        <div className="grid gap-4 lg:col-span-5">
                            {financeCards.slice(1).map(({ title, description, Icon }) => (
                                <article
                                    key={title}
                                    className="rounded-[1.45rem] border border-stone-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(249,246,240,0.94))] p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(15,23,42,0.07)] sm:p-6"
                                >
                                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200/80 bg-white/84 text-stone-400">
                                        <Icon className="h-[1.125rem] w-[1.125rem]" />
                                    </span>
                                    <h2 className="font-hero-display mt-5 text-[1.16rem] leading-tight text-slate-950 sm:text-[1.3rem]">
                                        {title}
                                    </h2>
                                    <p className="mt-2.5 max-w-[30ch] text-sm leading-6 text-slate-600">
                                        {description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 rounded-[1.3rem] border border-stone-200/80 bg-white/72 px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                                Guided Support
                            </p>
                            <p className="mt-1 text-sm leading-6 text-slate-600">
                                Need a direct conversation before sending full details?
                            </p>
                        </div>
                        <NavLink
                            to="/contact"
                            className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition duration-300 ease-out hover:-translate-y-0.5 hover:border-slate-950 hover:bg-stone-50"
                        >
                            Contact Desk
                        </NavLink>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 rounded-[1.3rem] border border-stone-200/80 bg-white/72 px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                                Buying Guides
                            </p>
                            <p className="mt-1 text-sm leading-6 text-slate-600">
                                Before you finance, check the costs and documents involved.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <NavLink
                                to="/guides/buying-a-coe-car-in-singapore"
                                className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition duration-300 ease-out hover:-translate-y-0.5 hover:border-slate-950 hover:bg-stone-50"
                            >
                                COE car guide
                            </NavLink>
                            <NavLink
                                to="/guides/yacht-buying-and-loan-singapore"
                                className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition duration-300 ease-out hover:-translate-y-0.5 hover:border-slate-950 hover:bg-stone-50"
                            >
                                Yacht buying guide
                            </NavLink>
                        </div>
                    </div>

                    <FaqSection items={financeFaqs} />
                </div>
            </section>
        </>
    );
}
