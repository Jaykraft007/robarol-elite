import { NavLink } from "react-router";

import { PageHero } from "../components/ui/page-hero";
import { useSiteData } from "../modules/site-data/site-data.context";
import { usePageSeo } from "../modules/seo/seo";

export function AboutPage() {
    usePageSeo({
        title: "About Robarol (Lats) | Yachts, Automobiles & Finance, Singapore",
        description:
            "Meet Robarol in Singapore: direct support for yacht and automobile purchases, finance and loan guidance, business development, and visa and PR support.",
        path: "/about"
    });

    const { company } = useSiteData();

    if (!company) {
        return null;
    }

    return (
        <>
            <PageHero
                eyebrow="About"
                title="Lats (Robarol)"
                description="Yachts & automobiles, finance & loans, business development and support for foreigners."
            />

            <section className="pb-10 pt-4 sm:pb-14 sm:pt-6">
                <div className="mx-auto grid w-[min(1200px,calc(100%-1rem))] gap-4 sm:w-[min(1200px,calc(100%-1.5rem))] sm:gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                    <figure className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white p-4 shadow-[0_16px_44px_rgba(15,23,42,0.06)]">
                        <img
                            src="/assets/catalog-mustang-side.jpg"
                            alt="Robarol showcase"
                            className="h-full min-h-[24rem] w-full rounded-[1.5rem] object-cover lg:min-h-[29rem]"
                        />
                    </figure>

                    <div className="rounded-[2rem] border border-stone-200 bg-[linear-gradient(135deg,rgba(255,255,255,0.99),rgba(250,246,238,0.94))] p-6 shadow-[0_16px_44px_rgba(15,23,42,0.06)] sm:p-8">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                            {company.name}
                        </p>
                        <h2 className="font-display mt-3 text-4xl leading-[0.95] text-slate-950 sm:text-5xl">
                            Direct support from {company.contactName}.
                        </h2>
                        <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                            Robarol supports yacht and automobile clients with business consulting, finance and loan guidance,
                            plus visa, PR and foreigner business setup support.
                        </p>

                        <div className="mt-5 grid gap-4 sm:grid-cols-3">
                            {[
                                ["Yachts", "Automobiles"],
                                ["Loans", "Finance"],
                                ["Visa", "PR Support"]
                            ].map(([value, label]) => (
                                <div key={label} className="rounded-[1.35rem] border border-stone-200/70 bg-white/82 p-4 shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                                    <strong className="font-display block text-3xl text-slate-950">{value}</strong>
                                    <span className="mt-2 block text-sm text-slate-600">{label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="pb-10 pt-2 sm:pb-14">
                <div className="mx-auto w-[min(1200px,calc(100%-1rem))] sm:w-[min(1200px,calc(100%-1.5rem))]">
                    <div className="rounded-[1.45rem] border border-stone-200 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(249,246,240,0.94))] p-5 shadow-[0_12px_32px_rgba(15,23,42,0.05)] sm:p-8">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">How Robarol Works</p>
                        <h2 className="font-display mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
                            Browse, inquire, and discuss the details directly.
                        </h2>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                            Robarol serves private and commercial clients in Singapore by phone, WhatsApp, and email. Start from a{" "}
                            <NavLink to="/inventory" className="font-medium text-slate-900 underline-offset-4 hover:underline">current listing</NavLink>, ask about{" "}
                            <NavLink to="/finance" className="font-medium text-slate-900 underline-offset-4 hover:underline">finance support</NavLink>, or send a{" "}
                            <NavLink to="/contact" className="font-medium text-slate-900 underline-offset-4 hover:underline">direct inquiry</NavLink>{" "}
                            for sourcing, business, visa, or{" "}
                            <NavLink to="/fitness" className="font-medium text-slate-900 underline-offset-4 hover:underline">training</NavLink> support.
                        </p>
                        <div className="mt-5 grid gap-3 sm:grid-cols-3">
                            {[
                                ["1", "Pick a listing or service", "Choose a car, yacht, property, loan, visa, or training request to start from."],
                                ["2", "Send the details", "Share the listing name, loan type, or your goal so the inquiry is easy to action."],
                                ["3", "Confirm next steps", "Discuss price, financing, availability, and scheduling directly with Robarol."]
                            ].map(([step, title, text]) => (
                                <div key={step} className="rounded-[1.25rem] border border-stone-200/70 bg-white/85 p-4 shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                                    <p className="text-sm font-semibold text-[#b54f32]">{step}.</p>
                                    <h3 className="mt-1.5 text-base font-semibold text-slate-950">{title}</h3>
                                    <p className="mt-1.5 text-sm leading-6 text-slate-600">{text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="pb-10 sm:pb-16">
                <div className="mx-auto w-[min(1200px,calc(100%-1rem))] rounded-[1.45rem] border border-stone-200 bg-white p-4 shadow-[0_12px_32px_rgba(15,23,42,0.05)] sm:w-[min(1200px,calc(100%-1.5rem))] sm:rounded-[2rem] sm:p-8 sm:shadow-[0_16px_44px_rgba(15,23,42,0.06)]">
                    <div className="grid gap-5 md:grid-cols-3">
                        {[
                            ["Yachts & Automobiles", "Retail, sourcing and direct support for yacht and automobile clients."],
                            ["Finance & Loans", "Home, business, personal, car and yacht loan support."],
                            ["Foreigners Support", "Visa, employment pass, PR application and business setup support."]
                        ].map(([title, text]) => (
                            <article key={title} className="rounded-[1.5rem] border border-stone-200/70 bg-stone-50 p-6">
                                <h3 className="text-xl font-semibold text-slate-950">{title}</h3>
                                <p className="mt-3 text-sm leading-7 text-slate-600">{text}</p>
                            </article>
                        ))}
                    </div>

                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                        <NavLink
                            to="/inventory"
                            className="inline-flex items-center justify-center rounded-full bg-[#b54f32] px-6 py-4 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(181,79,50,0.22)] transition duration-300 ease-out hover:brightness-[0.96]"
                        >
                            View Listings
                        </NavLink>
                        <NavLink
                            to="/contact"
                            className="inline-flex items-center justify-center rounded-full border border-stone-300 px-6 py-4 text-sm font-semibold text-slate-900 transition duration-300 ease-out hover:border-slate-950 hover:bg-stone-50"
                        >
                            Send Inquiry
                        </NavLink>
                    </div>
                </div>
            </section>
        </>
    );
}
