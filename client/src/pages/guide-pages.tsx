import { NavLink } from "react-router";

import { PageHero } from "../components/ui/page-hero";
import { buildArticleJsonLd, SITE_NAME, usePageSeo } from "../modules/seo/seo";

interface GuideSection {
    heading: string;
    paragraphs: string[];
}

function GuideContent({ sections }: { sections: GuideSection[] }) {
    return (
        <div className="mx-auto w-[min(1120px,calc(100%-1rem))] sm:w-[min(1120px,calc(100%-1.5rem))]">
            <div className="grid gap-4">
                {sections.map((section) => (
                    <article
                        key={section.heading}
                        className="rounded-[1.45rem] border border-stone-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(249,246,240,0.94))] p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)] sm:p-6"
                    >
                        <h2 className="font-hero-display text-[1.25rem] leading-tight text-slate-950 sm:text-[1.45rem]">
                            {section.heading}
                        </h2>
                        {section.paragraphs.map((paragraph) => (
                            <p key={paragraph} className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 sm:text-[0.98rem]">
                                {paragraph}
                            </p>
                        ))}
                    </article>
                ))}
            </div>
        </div>
    );
}

const COE_GUIDE_PATH = "/guides/buying-a-coe-car-in-singapore";
const COE_GUIDE_TITLE = "Buying a COE Car in Singapore: What to Check Before You Pay";
const COE_GUIDE_DESCRIPTION =
    "A practical guide to buying a COE car in Singapore: COE renewal and expiry, total running budget, financing basics, and the checks to make before viewing.";

const coeGuideSections: GuideSection[] = [
    {
        heading: "What a COE car is",
        paragraphs: [
            "A COE car is a car whose Certificate of Entitlement (COE) is approaching expiry or close to the end of its 10-year entitlement. Buyers often choose COE cars because the entry price can be lower than a similar car with many years of COE remaining.",
            "The shorter remaining entitlement is the trade-off. Always check the exact COE expiry date first, because it decides how long you can keep the car and how lenders and buyers will value it later."
        ]
    },
    {
        heading: "Check the remaining COE before anything else",
        paragraphs: [
            "Look at the COE expiry date, not just the registration year. A car registered many years ago may still have several years of COE left if it was renewed, while a younger car can have less time than you expect.",
            "When the COE expires, the car must be deregistered, exported, or renewed with a new COE for 5 or 10 years. Factor a possible renewal premium into your budget if you plan to keep the car beyond expiry."
        ]
    },
    {
        heading: "Budget for the total cost, not the sticker price",
        paragraphs: [
            "Your real budget includes the purchase price, insurance, road tax, servicing, repairs, and tyres. Older cars usually need a maintenance reserve, so ask about recent wear-and-tear work such as suspension, brakes, and air-conditioning.",
            "If you renew the COE later, that premium is separate from the purchase price. Comparing two cars is fairer when you compare total cost over the years you plan to own each car."
        ]
    },
    {
        heading: "Financing a COE car",
        paragraphs: [
            "Financing is available for selected COE cars, but lenders look closely at the remaining COE period and the loan tenure. A shorter remaining COE can mean a shorter maximum loan period or a larger deposit.",
            "Robarol provides finance support for selected automobile purchases. Send an inquiry with the listing name, and include your preferred loan amount or tenure if you know it. Final loan approval always depends on the lender."
        ]
    },
    {
        heading: "Checks to make before you view",
        paragraphs: [
            "Ask for the registration date, COE expiry date, mileage, number of previous owners, and recent servicing records. Check that the asking price matches the remaining entitlement, because two identical models can be worth very different amounts with different COE balances.",
            "On viewing, check cold-start behaviour, gearbox smoothness, engine and gearbox oil leaks, air-conditioning cooling, and all electronics. Dated items such as worn tyres or suspension parts are normal on older cars, but they should be priced into your offer."
        ]
    }
];

export function CoeCarGuidePage() {
    usePageSeo({
        title: `${COE_GUIDE_TITLE} | ${SITE_NAME}`,
        description: COE_GUIDE_DESCRIPTION,
        path: COE_GUIDE_PATH,
        type: "article",
        jsonLd: buildArticleJsonLd({ title: COE_GUIDE_TITLE, description: COE_GUIDE_DESCRIPTION, path: COE_GUIDE_PATH })
    });

    return (
        <>
            <PageHero eyebrow="Guide" title="Buying a COE car in Singapore" description={COE_GUIDE_DESCRIPTION} />
            <section className="pb-10 pt-4 sm:pb-14 sm:pt-6">
                <GuideContent sections={coeGuideSections} />
                <div className="mx-auto mt-5 flex w-[min(1120px,calc(100%-1rem))] flex-col gap-3 rounded-[1.3rem] border border-stone-200/80 bg-white/72 px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.04)] sm:w-[min(1120px,calc(100%-1.5rem))] sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <p className="text-sm leading-6 text-slate-600">Ready to compare COE cars with clear expiry dates and asking prices?</p>
                    <div className="flex flex-wrap gap-2">
                        <NavLink to="/inventory?category=automobiles" className="inline-flex items-center justify-center rounded-full bg-[#b54f32] px-4 py-2.5 text-sm font-semibold !text-white shadow-[0_12px_26px_rgba(181,79,50,0.18)] transition duration-300 hover:brightness-[0.97]">Browse automobiles</NavLink>
                        <NavLink to="/finance" className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition duration-300 hover:border-slate-950 hover:bg-stone-50">Finance support</NavLink>
                    </div>
                </div>
            </section>
        </>
    );
}

const YACHT_GUIDE_PATH = "/guides/yacht-buying-and-loan-singapore";
const YACHT_GUIDE_TITLE = "Buying a Yacht in Singapore: Costs, Checks, and Loan Basics";
const YACHT_GUIDE_DESCRIPTION =
    "A practical guide to buying a yacht or boat in Singapore: total ownership costs, survey and document checks, marina berthing, and how yacht financing works.";

const yachtGuideSections: GuideSection[] = [
    {
        heading: "Budget for ownership, not just the purchase price",
        paragraphs: [
            "The asking price is only the first cost. A realistic budget also includes marina berthing, insurance, routine servicing, fuel, cleaning, and a maintenance reserve for items such as engines, drives, upholstery, and electronics.",
            "Berthing availability and fees vary by marina and boat size, so confirm where the boat will be kept before you commit. The monthly running cost is often the deciding factor between two boats at similar prices."
        ]
    },
    {
        heading: "New or used: what actually matters",
        paragraphs: [
            "A new yacht gives you a full warranty and the latest systems, while a used yacht usually costs less up front and may already include equipment such as electronics, tender, and safety gear. Neither is automatically better value.",
            "Compare boats on length, year, engine hours, cabin layout, and documented service history. A slightly older boat with complete records and recent major servicing can be a safer buy than a cheaper boat with gaps in its history."
        ]
    },
    {
        heading: "Checks and documents before you pay",
        paragraphs: [
            "Before purchase, confirm the boat's ownership documents, registration or licence status where applicable, any outstanding finance, and whether the sale includes the engine, tender, and equipment shown in the listing.",
            "A pre-purchase survey or inspection by a qualified marine surveyor is strongly recommended for used boats. It can cover hull condition, engines and drives, steering, seacocks, electrical systems, and safety equipment, and it protects you from expensive surprises after handover."
        ]
    },
    {
        heading: "How yacht financing works",
        paragraphs: [
            "Yacht loans are usually secured against the boat, and lenders look at the boat's age, value, condition, and your income and credit profile. The loan amount, tenure, and interest rate depend on the lender's assessment of both you and the boat.",
            "Robarol provides finance support for selected yacht purchases, including boats listed on this website. Send an inquiry with the listing name, and include your preferred loan amount or tenure if you know it. Final approval always depends on the lender."
        ]
    },
    {
        heading: "Viewing questions worth asking",
        paragraphs: [
            "Ask about engine hours, last major service, recent repairs, antifouling date, and whether the boat is kept in the water or on a trailer or dry stack. Saltwater use makes service history especially important.",
            "Check passenger capacity and licensing limits for how you plan to use the boat, because capacity rules and insurance terms must match your actual use. If anything in the listing is unclear, ask before arranging a viewing."
        ]
    }
];

export function YachtGuidePage() {
    usePageSeo({
        title: `${YACHT_GUIDE_TITLE} | ${SITE_NAME}`,
        description: YACHT_GUIDE_DESCRIPTION,
        path: YACHT_GUIDE_PATH,
        type: "article",
        jsonLd: buildArticleJsonLd({ title: YACHT_GUIDE_TITLE, description: YACHT_GUIDE_DESCRIPTION, path: YACHT_GUIDE_PATH })
    });

    return (
        <>
            <PageHero eyebrow="Guide" title="Buying a yacht in Singapore" description={YACHT_GUIDE_DESCRIPTION} />
            <section className="pb-10 pt-4 sm:pb-14 sm:pt-6">
                <GuideContent sections={yachtGuideSections} />
                <div className="mx-auto mt-5 flex w-[min(1120px,calc(100%-1rem))] flex-col gap-3 rounded-[1.3rem] border border-stone-200/80 bg-white/72 px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.04)] sm:w-[min(1120px,calc(100%-1.5rem))] sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <p className="text-sm leading-6 text-slate-600">Ready to compare yachts and boats with clear asking prices?</p>
                    <div className="flex flex-wrap gap-2">
                        <NavLink to="/inventory?category=yachts" className="inline-flex items-center justify-center rounded-full bg-[#b54f32] px-4 py-2.5 text-sm font-semibold !text-white shadow-[0_12px_26px_rgba(181,79,50,0.18)] transition duration-300 hover:brightness-[0.97]">Browse yachts</NavLink>
                        <NavLink to="/finance" className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition duration-300 hover:border-slate-950 hover:bg-stone-50">Yacht loan support</NavLink>
                    </div>
                </div>
            </section>
        </>
    );
}
