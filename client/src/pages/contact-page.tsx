import { useMemo, useState, type FormEvent } from "react";

import { CheckIcon, FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, WhatsappIcon } from "../components/ui/site-icon";
import { TurnstileWidget } from "../components/ui/turnstile-widget";
import { ApiError } from "../modules/core/api-client";
import { turnstileSiteKey } from "../modules/core/env";
import { formatListingPrice } from "../modules/site-data/listing-helpers";
import { useSiteData } from "../modules/site-data/site-data.context";
import { usePageSeo } from "../modules/seo/seo";
import { buildWhatsAppLink, createInquiryMessage } from "../utils/inquiry-links";

interface ContactFormState {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    selectedListing: string;
    message: string;
}

function createInitialContactFormState(): ContactFormState {
    return {
        fullName: "",
        email: "",
        phone: "",
        location: "",
        selectedListing: "General inquiry",
        message: "Hello, I would like to make an inquiry. Please share the next steps."
    };
}

export function ContactPage() {
    usePageSeo({
        title: "Contact Robarol | Car, Yacht & Finance Inquiries in Singapore",
        description:
            "Contact Robarol in Singapore for automobile and yacht inquiries, finance and loan support, business assistance, or visa and relocation support.",
        path: "/contact"
    });

    const { company, createInquiry, listings } = useSiteData();
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
    const [turnstileResetKey, setTurnstileResetKey] = useState(0);
    const [formState, setFormState] = useState<ContactFormState>(() => createInitialContactFormState());

    if (!company) {
        return null;
    }

    const serviceOptions = [
        "General inquiry",
        "Automobile sourcing",
        "Finance & loan support",
        "Business assistance",
        "Visa & relocation support",
        "Swimming & personal training"
    ];

    const selectedListing = listings.find((listing) => listing.title === formState.selectedListing);

    const inquiryMessage = useMemo(() => createInquiryMessage({
        fullName: formState.fullName,
        email: formState.email,
        phone: formState.phone,
        location: formState.location,
        listingName: formState.selectedListing,
        price: selectedListing ? formatListingPrice(selectedListing) : "Request pricing",
        message: formState.message
    }), [formState, selectedListing]);

    const whatsappLink = buildWhatsAppLink(company.whatsappNumber, inquiryMessage);

    const handleChange = (field: keyof ContactFormState, value: string) => {
        setFormState((current) => ({
            ...current,
            [field]: value
        }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);

        if (turnstileSiteKey && !turnstileToken) {
            setErrorMessage("Please complete the verification before submitting.");
            return;
        }

        setIsSubmitting(true);

        try {
            await createInquiry({
                listingId: selectedListing?.id ?? null,
                fullName: formState.fullName,
                email: formState.email,
                phone: formState.phone,
                location: formState.location,
                message: inquiryMessage,
                source: "contact_page",
                interestLabel: formState.selectedListing,
                turnstileToken
            });
            setIsSubmitted(true);
        } catch (error) {
            if (error instanceof ApiError) {
                setErrorMessage(error.message);
            } else {
                setErrorMessage("Unable to submit inquiry right now.");
            }
        } finally {
            setIsSubmitting(false);

            if (turnstileSiteKey) {
                setTurnstileToken(null);
                setTurnstileResetKey((current) => current + 1);
            }
        }
    };

    const handleNewInquiry = () => {
        setFormState(createInitialContactFormState());
        setIsSubmitted(false);
        setErrorMessage(null);
        setTurnstileToken(null);
        setTurnstileResetKey((current) => current + 1);
    };

    return (
        <>
            <section className="pt-2.5 sm:pt-4">
                <div className="mx-auto w-[min(1120px,calc(100%-1rem))] sm:w-[min(1120px,calc(100%-1.5rem))]">
                    <div className="max-w-[40rem]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                            Contact
                        </p>
                        <h1 className="font-hero-display mt-2 text-[1.6rem] leading-[1.02] text-slate-950 sm:text-[2.2rem] lg:text-[2.7rem]">
                            Contact & inquiry.
                        </h1>
                        <p className="mt-3 max-w-[34rem] text-sm leading-6 text-slate-600 sm:text-[0.98rem] sm:leading-7">
                            Reach out for listings, sourcing, finance or support.
                        </p>
                    </div>
                </div>
            </section>

            <section className="pb-7 pt-4 sm:pb-9 sm:pt-5">
                <div className="mx-auto grid w-[min(1120px,calc(100%-1rem))] min-w-0 gap-4 sm:w-[min(1120px,calc(100%-1.5rem))] sm:gap-5 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]">
                    <aside className="min-w-0 overflow-hidden rounded-[1.35rem] border border-stone-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(249,246,240,0.95))] p-4 shadow-[0_12px_28px_rgba(15,23,42,0.05)] sm:rounded-[1.55rem] sm:p-5">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                                Direct Contact
                            </p>
                            <h2 className="font-hero-display mt-2 text-[1.3rem] leading-tight text-slate-950 sm:text-[1.55rem]">
                                {company.contactName} (Robarol)
                            </h2>
                        </div>

                        <div className="mt-4">
                            <a
                                href={buildWhatsAppLink(company.whatsappNumber, "Hello Robarol, I would like to make an inquiry.")}
                                target="_blank"
                                rel="noreferrer"
                                className="flex min-w-0 max-w-full items-center gap-3 rounded-[1.1rem] border border-emerald-200/80 bg-emerald-50/92 px-3.5 py-3.5 text-sm text-emerald-800 shadow-[0_10px_24px_rgba(5,150,105,0.07)] transition duration-300 ease-out hover:-translate-y-0.5"
                            >
                                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white shadow-[0_10px_20px_rgba(22,163,74,0.18)]">
                                    <WhatsappIcon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block font-semibold">WhatsApp</span>
                                    <span className="block truncate text-[13px] text-emerald-700">{company.phone}</span>
                                </span>
                                <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700">Open</span>
                            </a>
                        </div>

                        <div className="mt-3 grid min-w-0 gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                            <a
                                href={`tel:${company.phone.replace(/\s+/g, "")}`}
                                className="flex min-w-0 items-center gap-3 rounded-[1rem] border border-stone-200/75 bg-white/84 px-3.5 py-3 text-sm text-slate-900 shadow-[0_8px_18px_rgba(15,23,42,0.04)] transition duration-300 ease-out hover:-translate-y-0.5"
                            >
                                <span className="inline-flex h-[2.125rem] w-[2.125rem] shrink-0 items-center justify-center rounded-full bg-stone-100 text-slate-700">
                                    <PhoneIcon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block font-semibold">Phone</span>
                                    <span className="block truncate text-[13px] text-slate-600">{company.phone}</span>
                                </span>
                            </a>

                            <a
                                href={`mailto:${company.email}`}
                                className="flex min-w-0 items-center gap-3 rounded-[1rem] border border-stone-200/75 bg-white/84 px-3.5 py-3 text-sm text-slate-900 shadow-[0_8px_18px_rgba(15,23,42,0.04)] transition duration-300 ease-out hover:-translate-y-0.5"
                            >
                                <span className="inline-flex h-[2.125rem] w-[2.125rem] shrink-0 items-center justify-center rounded-full bg-stone-100 text-slate-700">
                                    <MailIcon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block font-semibold">Email</span>
                                    <span className="block break-all text-[13px] leading-5 text-slate-600">{company.email}</span>
                                </span>
                            </a>
                        </div>

                        <div className="mt-4 border-t border-stone-200/80 pt-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                                Support Areas
                            </p>
                            <ul className="mt-3 grid gap-2 text-[13px] leading-5 text-slate-600">
                                <li>Automobile sourcing</li>
                                <li>Finance &amp; loan support</li>
                                <li>Business assistance</li>
                                <li>Visa &amp; relocation support</li>
                                <li>Swimming &amp; personal training</li>
                            </ul>
                        </div>

                        <div className="mt-4 border-t border-stone-200/80 pt-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                                Training Rates
                            </p>
                            <div className="mt-3 grid gap-2 text-[13px] leading-5 text-slate-600">
                                <p>Competitive swimming training: <span className="font-semibold text-slate-900">$250/hr</span></p>
                                <p>Beginner swimming: <span className="font-semibold text-slate-900">$350 for 5 sessions</span></p>
                                <p>Personal training for models: <span className="font-semibold text-slate-900">$200/hr</span></p>
                                <p>Regular personal training: <span className="font-semibold text-slate-900">$90/hr</span></p>
                            </div>
                        </div>

                        <div className="mt-4 border-t border-stone-200/80 pt-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                                Serving Singapore
                            </p>
                            <p className="mt-2 text-[13px] leading-5 text-slate-600">
                                Robarol serves private and commercial clients in Singapore by phone at {company.phone}, WhatsApp, and email at {company.email}. Use any of these channels for listings, finance, business, visa, or training inquiries.
                            </p>
                        </div>

                        <div className="mt-4 border-t border-stone-200/80 pt-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                                Before You Inquire
                            </p>
                            <ul className="mt-3 grid gap-2 text-[13px] leading-5 text-slate-600">
                                <li>For a car, yacht, or property, include the listing name and asking price you saw.</li>
                                <li>For finance, include the listing or loan type and the amount you have in mind, if known.</li>
                                <li>For training, include the program, your current level, and your preferred schedule.</li>
                                <li>For visa or business support, briefly share your situation and your goal.</li>
                            </ul>
                        </div>

                        <div className="mt-4 grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2.5">
                            <a
                                href={company.instagramUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-w-0 items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-3 py-2.5 text-[13px] font-semibold text-slate-900 transition duration-300 ease-out hover:-translate-y-0.5 hover:border-slate-950 hover:bg-stone-50 sm:px-4"
                            >
                                <InstagramIcon className="h-4 w-4 shrink-0" />
                                <span className="truncate">Instagram</span>
                            </a>
                            <a
                                href={company.facebookUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-w-0 items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-3 py-2.5 text-[13px] font-semibold text-slate-900 transition duration-300 ease-out hover:-translate-y-0.5 hover:border-slate-950 hover:bg-stone-50 sm:px-4"
                            >
                                <FacebookIcon className="h-4 w-4 shrink-0" />
                                <span className="truncate">Facebook</span>
                            </a>
                        </div>
                    </aside>

                    <div className="min-w-0 overflow-hidden rounded-[1.35rem] border border-stone-200/80 bg-white/92 p-4 shadow-[0_12px_28px_rgba(15,23,42,0.05)] sm:rounded-[1.55rem] sm:p-5 lg:p-6">
                        {isSubmitted ? (
                            <div className="rounded-[1.2rem] border border-emerald-200/85 bg-[linear-gradient(135deg,rgba(236,253,245,0.96),rgba(255,255,255,0.96))] p-4 shadow-[0_14px_34px_rgba(5,150,105,0.08)] sm:p-5">
                                <div className="flex items-start gap-3">
                                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-[0_12px_24px_rgba(5,150,105,0.16)]">
                                        <CheckIcon className="h-5 w-5" />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="font-hero-display text-[1.2rem] leading-tight text-emerald-950 sm:text-[1.35rem]">
                                            Inquiry sent successfully.
                                        </p>
                                        <p className="mt-2 text-sm leading-6 text-emerald-800">
                                            Robarol has received your request and sent a confirmation to your email.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                                    <button
                                        type="button"
                                        onClick={handleNewInquiry}
                                        className="inline-flex items-center justify-center rounded-full bg-[#b54f32] px-5 py-2.5 text-sm font-semibold !text-white shadow-[0_10px_22px_rgba(181,79,50,0.14)] transition duration-300 ease-out hover:-translate-y-0.5 hover:brightness-[0.97] hover:!text-white"
                                    >
                                        Send another inquiry
                                    </button>
                                    <a
                                        href={whatsappLink}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white/75 px-5 py-2.5 text-sm font-medium text-emerald-700 transition duration-300 ease-out hover:-translate-y-0.5 hover:bg-emerald-50"
                                    >
                                        <WhatsappIcon className="h-4 w-4" />
                                        Continue on WhatsApp
                                    </a>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={(event) => void handleSubmit(event)}>
                                <div>
                                    <h2 className="font-hero-display text-[1.3rem] leading-tight text-slate-950 sm:text-[1.55rem]">
                                        Submit inquiry
                                    </h2>
                                    <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                                        Share your details and what you need help with.
                                    </p>
                                </div>

                                <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-3.5">
                                    <label className="grid gap-1.5 text-sm text-slate-700">
                                        <span className="text-[13px] font-medium">Full Name</span>
                                        <input
                                            type="text"
                                            required
                                            value={formState.fullName}
                                            onChange={(event) => handleChange("fullName", event.target.value)}
                                            className="h-11 rounded-[0.95rem] border border-stone-300 bg-white px-4 text-slate-950 outline-none transition duration-300 focus:border-[#b54f32] focus:ring-4 focus:ring-[#b54f32]/8"
                                        />
                                    </label>
                                    <label className="grid gap-1.5 text-sm text-slate-700">
                                        <span className="text-[13px] font-medium">Email Address</span>
                                        <input
                                            type="email"
                                            required
                                            value={formState.email}
                                            onChange={(event) => handleChange("email", event.target.value)}
                                            className="h-11 rounded-[0.95rem] border border-stone-300 bg-white px-4 text-slate-950 outline-none transition duration-300 focus:border-[#b54f32] focus:ring-4 focus:ring-[#b54f32]/8"
                                        />
                                    </label>
                                    <label className="grid gap-1.5 text-sm text-slate-700">
                                        <span className="text-[13px] font-medium">Phone / WhatsApp</span>
                                        <input
                                            type="tel"
                                            required
                                            value={formState.phone}
                                            onChange={(event) => handleChange("phone", event.target.value)}
                                            className="h-11 rounded-[0.95rem] border border-stone-300 bg-white px-4 text-slate-950 outline-none transition duration-300 focus:border-[#b54f32] focus:ring-4 focus:ring-[#b54f32]/8"
                                        />
                                    </label>
                                    <label className="grid gap-1.5 text-sm text-slate-700">
                                        <span className="text-[13px] font-medium">Country / Location</span>
                                        <input
                                            type="text"
                                            required
                                            value={formState.location}
                                            onChange={(event) => handleChange("location", event.target.value)}
                                            className="h-11 rounded-[0.95rem] border border-stone-300 bg-white px-4 text-slate-950 outline-none transition duration-300 focus:border-[#b54f32] focus:ring-4 focus:ring-[#b54f32]/8"
                                        />
                                    </label>
                                    <label className="grid gap-1.5 text-sm text-slate-700 sm:col-span-2">
                                        <span className="text-[13px] font-medium">What do you need help with?</span>
                                        <select
                                            value={formState.selectedListing}
                                            onChange={(event) => handleChange("selectedListing", event.target.value)}
                                            className="h-11 rounded-[0.95rem] border border-stone-300 bg-white px-4 text-slate-950 outline-none transition duration-300 focus:border-[#b54f32] focus:ring-4 focus:ring-[#b54f32]/8"
                                        >
                                            {serviceOptions.map((option) => (
                                                <option key={option} value={option}>
                                                    {option}
                                                </option>
                                            ))}
                                            {listings.map((listing) => (
                                                <option key={listing.id} value={listing.title}>
                                                    {listing.title}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                    <label className="grid gap-1.5 text-sm text-slate-700 sm:col-span-2">
                                        <span className="text-[13px] font-medium">Message</span>
                                        <textarea
                                            rows={5}
                                            required
                                            value={formState.message}
                                            onChange={(event) => handleChange("message", event.target.value)}
                                            className="min-h-28 rounded-[0.95rem] border border-stone-300 bg-white px-4 py-3 text-slate-950 outline-none transition duration-300 focus:border-[#b54f32] focus:ring-4 focus:ring-[#b54f32]/8"
                                        />
                                    </label>
                                    {turnstileSiteKey ? (
                                        <div className="sm:col-span-2">
                                            <TurnstileWidget
                                                siteKey={turnstileSiteKey}
                                                resetKey={turnstileResetKey}
                                                onTokenChange={setTurnstileToken}
                                            />
                                        </div>
                                    ) : null}
                                </div>

                                {errorMessage ? (
                                    <div className="mt-4 rounded-[1rem] border border-[#e3b4a6] bg-[#fdf1ec] px-4 py-3 text-sm text-[#8f3c28]">
                                        {errorMessage}
                                    </div>
                                ) : null}

                                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="inline-flex items-center justify-center rounded-full bg-[#b54f32] px-5 py-2.5 text-sm font-semibold !text-white shadow-[0_12px_26px_rgba(181,79,50,0.18)] transition duration-300 ease-out hover:-translate-y-0.5 hover:brightness-[0.97] hover:!text-white"
                                    >
                                        {isSubmitting ? "Submitting..." : "Submit Inquiry"}
                                    </button>
                                    <a
                                        href={whatsappLink}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-200/85 bg-emerald-50/75 px-5 py-2.5 text-sm font-semibold text-emerald-700 transition duration-300 ease-out hover:-translate-y-0.5 hover:bg-emerald-100/80"
                                    >
                                        <WhatsappIcon className="h-4 w-4" />
                                        Continue on WhatsApp
                                    </a>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}
