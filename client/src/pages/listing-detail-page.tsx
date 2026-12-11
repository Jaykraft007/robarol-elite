import { useState } from "react";
import { Link, NavLink, useParams } from "react-router";

import { InquiryForm } from "../components/listings/inquiry-form";
import { ListingCard } from "../components/listings/listing-card";
import {
    getListingDisplayStatusLabel,
    getListingInquiryLabel,
    getListingStatusClassName,
    listingCategoryMeta
} from "../components/listings/listing-meta";
import { ArrowUpRightIcon } from "../components/ui/site-icon";
import {
    findListingBySlug,
    formatListingPrice,
    getListingDisplayDetails,
    getListingInquiryDefaultMessage,
    getListingPath,
    getListingSeoTitle
} from "../modules/site-data/listing-helpers";
import { useSiteData } from "../modules/site-data/site-data.context";
import type { Listing } from "../modules/site-data/site-data.types";
import { SITE_NAME, SITE_URL, usePageSeo } from "../modules/seo/seo";
import { buildWhatsAppLink } from "../utils/inquiry-links";
import { NotFoundPage } from "./not-found-page";

function buildListingJsonLd(listing: Listing) {
    const url = `${SITE_URL}${getListingPath(listing)}`;
    const image = listing.mainImage.startsWith("http") ? listing.mainImage : `${SITE_URL}${listing.mainImage}`;
    const availability =
        listing.status === "available" ? "https://schema.org/InStock" : listing.status === "coming_soon" ? "https://schema.org/PreOrder" : "https://schema.org/SoldOut";
    const listingType = listing.category === "automobiles" ? "Vehicle" : listing.category === "yachts" ? "Boat" : "Product";

    return [
        {
            "@context": "https://schema.org",
            "@type": listingType,
            name: listing.title,
            description: listing.shortDescription,
            image: [image],
            url,
            brand: { "@type": "Brand", name: SITE_NAME },
            offers: {
                "@type": "Offer",
                url,
                priceCurrency: "SGD",
                price: listing.price,
                availability,
                seller: { "@type": "Organization", name: SITE_NAME, url: SITE_URL }
            }
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: "Listings", item: `${SITE_URL}/inventory` },
                {
                    "@type": "ListItem",
                    position: 3,
                    name: listingCategoryMeta[listing.category].label,
                    item: `${SITE_URL}/inventory?category=${listing.category}`
                },
                { "@type": "ListItem", position: 4, name: listing.title, item: url }
            ]
        }
    ];
}

export function ListingDetailPage() {
    const { listingSlug } = useParams();
    const { company, getListingsByCategory, isLoading, listings } = useSiteData();
    const [activeImage, setActiveImage] = useState("");
    const [inquiryListing, setInquiryListing] = useState<Listing | null>(null);
    const listing = findListingBySlug(listings, listingSlug);

    usePageSeo(
        listing
            ? {
                  title: `${getListingSeoTitle(listing)} | ${SITE_NAME}`,
                  description: `${listing.title} at Robarol Singapore. Asking price S$${formatListingPrice(listing)}. ${listing.shortDescription}`.slice(0, 200),
                  path: getListingPath(listing),
                  image: listing.mainImage,
                  type: "product",
                  jsonLd: buildListingJsonLd(listing)
              }
            : {
                  title: `Listing Not Found | ${SITE_NAME}`,
                  path: "/inventory",
                  noindex: true
              }
    );

    if (isLoading && !listing) {
        return (
            <section className="pb-10 pt-4 sm:pb-14">
                <div className="mx-auto w-[min(1120px,calc(100%-1rem))] sm:w-[min(1120px,calc(100%-1.5rem))]">
                    <div className="rounded-[1.45rem] border border-stone-200 bg-white/92 p-5 text-center shadow-[0_14px_32px_rgba(15,23,42,0.06)] sm:p-7">
                        <p className="text-sm text-slate-600">Loading listing...</p>
                    </div>
                </div>
            </section>
        );
    }

    if (!listing || listing.status === "hidden") {
        return <NotFoundPage />;
    }

    const categoryMeta = listingCategoryMeta[listing.category];
    const galleryImages = Array.from(new Set([listing.mainImage, ...listing.galleryImages].filter(Boolean)));
    const displayImage = galleryImages.includes(activeImage) ? activeImage : galleryImages[0];
    const detailItems = getListingDisplayDetails(listing);
    const inquiryLabel = getListingInquiryLabel(listing);
    const relatedListings = getListingsByCategory(listing.category).filter((item) => item.id !== listing.id).slice(0, 3);
    const whatsappLink = buildWhatsAppLink(company?.whatsappNumber ?? "", getListingInquiryDefaultMessage(listing));

    return (
        <>
            <section className="pb-10 pt-4 sm:pb-14 sm:pt-6">
                <div className="mx-auto w-[min(1120px,calc(100%-1rem))] sm:w-[min(1120px,calc(100%-1.5rem))]">
                    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[13px] text-slate-500">
                        <NavLink to="/" className="hover:text-slate-950">Home</NavLink>
                        <span aria-hidden="true">/</span>
                        <NavLink to="/inventory" className="hover:text-slate-950">Listings</NavLink>
                        <span aria-hidden="true">/</span>
                        <NavLink to={`/inventory?category=${listing.category}`} className="hover:text-slate-950">
                            {categoryMeta.label}
                        </NavLink>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page" className="text-slate-800">{listing.title}</span>
                    </nav>

                    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.16fr)_minmax(0,0.84fr)] lg:gap-8">
                        <div>
                            <div className="relative overflow-hidden rounded-[1.5rem] border border-stone-200/80 bg-[#f5efe7] shadow-[0_18px_44px_rgba(15,23,42,0.08)] sm:rounded-[1.8rem]">
                                <img src={displayImage} alt={listing.title} className="h-[18rem] w-full object-cover object-center sm:h-[26rem] lg:h-[34rem]" />
                            </div>
                            {galleryImages.length > 1 ? (
                                <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-3">
                                    {galleryImages.map((image, index) => (
                                        <button
                                            key={`${listing.id}-${image}-${index}`}
                                            type="button"
                                            onClick={() => setActiveImage(image)}
                                            className={[
                                                "shrink-0 overflow-hidden rounded-[1.05rem] border bg-white shadow-[0_10px_24px_rgba(15,23,42,0.06)] transition duration-300",
                                                displayImage === image ? "border-[#b54f32]/60 ring-2 ring-[#b54f32]/14" : "border-stone-200/80 hover:border-stone-300"
                                            ].join(" ")}
                                            aria-label={`View image ${index + 1}`}
                                        >
                                            <img src={image} alt={`${listing.title} view ${index + 1}`} className="h-20 w-24 object-cover sm:h-24 sm:w-32" />
                                        </button>
                                    ))}
                                </div>
                            ) : null}
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200/90 bg-white/88 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-900">
                                    <categoryMeta.Icon className="h-3.5 w-3.5" />
                                    {categoryMeta.label}
                                </span>
                                <span className={["inline-flex rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]", getListingStatusClassName(listing.status)].join(" ")}>
                                    {getListingDisplayStatusLabel(listing.status)}
                                </span>
                            </div>

                            <h1 className="font-hero-display mt-4 text-[1.9rem] leading-[1.02] text-slate-950 sm:text-[2.4rem]">
                                {listing.title}
                            </h1>

                            <div className="mt-5 border-t border-stone-200/75 pt-4">
                                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">Asking Price</span>
                                <strong className="font-hero-display mt-2 block text-[2rem] leading-none text-[#b54f32] sm:text-[2.35rem]">
                                    S${formatListingPrice(listing)}
                                </strong>
                            </div>

                            <p className="mt-5 text-sm leading-6 text-slate-600 sm:text-[0.98rem] sm:leading-7">{listing.shortDescription}</p>

                            {detailItems.length > 0 ? (
                                <dl className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2 sm:gap-y-4">
                                    {detailItems.map((detail) => (
                                        <div key={`${listing.id}-${detail.label}`} className="border-t border-stone-200/75 pt-3">
                                            <dt className="text-[10px] font-medium uppercase tracking-[0.16em] text-stone-400">{detail.label}</dt>
                                            <dd className="mt-1.5 text-sm font-medium text-slate-800 sm:text-[15px]">{detail.value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            ) : null}

                            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setInquiryListing(listing)}
                                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#b54f32] px-5 py-3 text-sm font-semibold !text-white shadow-[0_12px_28px_rgba(181,79,50,0.18)] transition duration-300 ease-out hover:-translate-y-0.5 hover:brightness-[0.97] hover:!text-white"
                                >
                                    {inquiryLabel}
                                    <ArrowUpRightIcon className="h-4 w-4" />
                                </button>
                                <a
                                    href={whatsappLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center justify-center rounded-full border border-emerald-200/80 bg-white/88 px-5 py-3 text-sm font-semibold text-emerald-700 transition duration-300 ease-out hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/80"
                                >
                                    Message on WhatsApp
                                </a>
                            </div>

                            <p className="mt-4 text-[13px] leading-6 text-slate-500">
                                Listed in Singapore by Robarol. Financing support is available for selected purchases.{" "}
                                <Link to="/finance" className="font-medium text-slate-800 underline-offset-4 hover:underline">Ask about finance</Link>.
                            </p>
                        </div>
                    </div>

                    {relatedListings.length > 0 ? (
                        <div className="mt-10">
                            <h2 className="font-hero-display text-[1.5rem] leading-tight text-slate-950 sm:text-[1.8rem]">Similar listings</h2>
                            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {relatedListings.map((relatedListing) => (
                                    <ListingCard key={relatedListing.id} listing={relatedListing} onEnquire={setInquiryListing} variant="compact" />
                                ))}
                            </div>
                        </div>
                    ) : null}
                </div>
            </section>

            {company ? <InquiryForm company={company} listing={inquiryListing} onClose={() => setInquiryListing(null)} /> : null}
        </>
    );
}
