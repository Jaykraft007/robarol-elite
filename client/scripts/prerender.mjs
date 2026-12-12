// Prerenders crawlable HTML for public pages and one page per listing.
// Runs after `vite build` (see the client build script). Listing data comes
// from the same public Supabase table the app reads at runtime, so newly
// added listings get a page on the next deploy. If the fetch fails, the
// static pages are still generated and the listing pages are skipped.
//
// Keep SITE_URL, slug helpers, and company details in sync with
// src/modules/seo/seo.ts, src/modules/site-data/listing-helpers.ts, and
// src/modules/site-data/site-data.data.ts.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE_URL = "https://www.robarol.com";
const SITE_NAME = "Robarol";
const DEFAULT_IMAGE = `${SITE_URL}/assets/hero-lifestyle-marketplace.jpg`;
const COMPANY_EMAIL = "yachts@robarol.com";
const COMPANY_PHONE_DISPLAY = "+65 8086 8730";
const COMPANY_WHATSAPP = "6580868730";

const clientDirectory = dirname(dirname(fileURLToPath(import.meta.url)));
const distDirectory = join(clientDirectory, "dist");

const categoryLabels = {
    automobiles: "Automobiles",
    yachts: "Yachts",
    properties: "Properties"
};

const specOrder = {
    automobiles: [
        ["year", "Year"],
        ["mileage", "Mileage"],
        ["coeExpiryDate", "COE Expiry Date"]
    ],
    yachts: [
        ["year", "Year"],
        ["length", "Length"],
        ["engineHours", "Engine Hours"],
        ["cabins", "Cabins"],
        ["marina", "Marina"]
    ],
    properties: [
        ["bedrooms", "Bedrooms"],
        ["bathrooms", "Bathrooms"],
        ["interiorSize", "Interior Size"],
        ["parking", "Parking"],
        ["view", "View"],
        ["propertyType", "Property Type"]
    ]
};

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function slugifyListingTitle(title) {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)
        .replace(/-+$/g, "");
}

function getListingSlug(listing) {
    const titleSlug = slugifyListingTitle(listing.title) || "listing";

    return `${titleSlug}-${String(listing.id).replace(/[^a-z0-9]/gi, "").slice(0, 8).toLowerCase()}`;
}

function getListingPath(listing) {
    return `/inventory/${getListingSlug(listing)}`;
}

function getListingSeoTitle(listing) {
    const year = listing.specs?.year?.match(/\d{4}/)?.[0];
    const yearPart = year && !listing.title.includes(year) ? ` (${year})` : "";

    return `${listing.title}${yearPart} for Sale in Singapore`;
}

function absoluteUrl(value) {
    if (!value) {
        return DEFAULT_IMAGE;
    }

    return value.startsWith("http://") || value.startsWith("https://") ? value : `${SITE_URL}${value.startsWith("/") ? "" : "/"}${value}`;
}

function formatPrice(price) {
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Number(price) || 0);
}

function formatSpecValue(key, value) {
    if (key !== "coeExpiryDate") {
        return value;
    }

    const parsed = new Date(value);

    return Number.isNaN(parsed.getTime())
        ? value
        : new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(parsed);
}

function readClientEnv() {
    const envPath = join(clientDirectory, ".env");
    const values = {};

    if (existsSync(envPath)) {
        for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
            const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);

            if (match) {
                values[match[1]] = (match[2] ?? "").replace(/^["']|["']$/g, "");
            }
        }
    }

    return {
        supabaseUrl: process.env.VITE_SUPABASE_URL?.trim() || values.VITE_SUPABASE_URL || "",
        supabaseAnonKey: process.env.VITE_SUPABASE_ANON_KEY?.trim() || values.VITE_SUPABASE_ANON_KEY || ""
    };
}

async function fetchPublicListings() {
    const { supabaseUrl, supabaseAnonKey } = readClientEnv();

    if (!supabaseUrl || !supabaseAnonKey) {
        console.warn("[prerender] Supabase env not found; generating static pages only.");
        return [];
    }

    const query = new URLSearchParams({
        select: "id,title,category,status,price,short_description,main_image_url,gallery_images,specs,show_on_website,updated_at",
        order: "featured.desc,updated_at.desc"
    });
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/listings?${query}`, {
        headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`
        }
    });

    if (!response.ok) {
        throw new Error(`Supabase listings request failed with status ${response.status}.`);
    }

    const rows = await response.json();

    return rows
        .filter((row) => row.show_on_website !== false && row.status !== "hidden" && row.title)
        .map((row) => ({
            id: row.id,
            title: row.title,
            category: row.category,
            status: row.status,
            price: Number(row.price) || 0,
            shortDescription: row.short_description ?? "",
            mainImage: row.main_image_url ?? "",
            galleryImages: row.gallery_images ?? [],
            specs: row.specs ?? {},
            updatedAt: row.updated_at ?? ""
        }));
}

function listingAvailability(status) {
    if (status === "available") {
        return "https://schema.org/InStock";
    }

    return status === "coming_soon" ? "https://schema.org/PreOrder" : "https://schema.org/SoldOut";
}

function buildListingJsonLd(listing) {
    const url = `${SITE_URL}${getListingPath(listing)}`;
    const type = listing.category === "automobiles" ? "Vehicle" : listing.category === "yachts" ? "Boat" : "Product";

    return [
        {
            "@context": "https://schema.org",
            "@type": type,
            name: listing.title,
            description: listing.shortDescription,
            image: [absoluteUrl(listing.mainImage)],
            url,
            brand: { "@type": "Brand", name: SITE_NAME },
            offers: {
                "@type": "Offer",
                url,
                priceCurrency: "SGD",
                price: listing.price,
                availability: listingAvailability(listing.status),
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
                    name: categoryLabels[listing.category] ?? listing.category,
                    item: `${SITE_URL}/inventory?category=${listing.category}`
                },
                { "@type": "ListItem", position: 4, name: listing.title, item: url }
            ]
        }
    ];
}

function listingLinksHtml(listingsToLink) {
    if (listingsToLink.length === 0) {
        return "";
    }

    const items = listingsToLink
        .map(
            (listing) =>
                `<li><a href="${getListingPath(listing)}">${escapeHtml(listing.title)}</a> — S$${formatPrice(listing.price)}</li>`
        )
        .join("");

    return `<ul>${items}</ul>`;
}

function listingBodyHtml(listing, allListings) {
    const gallery = Array.from(new Set([listing.mainImage, ...listing.galleryImages].filter(Boolean)));
    const specs = (specOrder[listing.category] ?? [])
        .map(([key, label]) => {
            const value = listing.specs?.[key];

            return value ? `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(formatSpecValue(key, value))}</dd></div>` : "";
        })
        .filter(Boolean)
        .join("");
    const related = allListings.filter((item) => item.category === listing.category && item.id !== listing.id).slice(0, 3);
    const whatsappText = encodeURIComponent(
        `Hello Robarol, I am interested in the ${listing.title}. It is listed at ${formatPrice(listing.price)}. Please send me more details.`
    );

    return [
        `<header><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/inventory">Listings</a> / <a href="/inventory?category=${listing.category}">${escapeHtml(categoryLabels[listing.category] ?? listing.category)}</a> / <span aria-current="page">${escapeHtml(listing.title)}</span></nav></header>`,
        `<main>`,
        `<h1>${escapeHtml(listing.title)}</h1>`,
        gallery.length > 0 ? `<img src="${escapeHtml(gallery[0])}" alt="${escapeHtml(listing.title)}" width="1200" height="800">` : "",
        `<p><strong>Asking price:</strong> S$${formatPrice(listing.price)}</p>`,
        listing.shortDescription ? `<p>${escapeHtml(listing.shortDescription)}</p>` : "",
        specs ? `<dl>${specs}</dl>` : "",
        `<p><a href="https://wa.me/${COMPANY_WHATSAPP}?text=${whatsappText}" target="_blank" rel="noreferrer">Message on WhatsApp</a> · <a href="/contact">Send an inquiry</a> · <a href="/finance">Ask about finance</a></p>`,
        related.length > 0 ? `<h2>Similar listings</h2>${listingLinksHtml(related)}` : "",
        `</main>`
    ].join("\n");
}

function setMetaContent(html, attribute, key, value) {
    const pattern = new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="[^"]*">`, "i");
    const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}">`;

    return pattern.test(html) ? html.replace(pattern, () => tag) : html.replace("</head>", () => `    ${tag}\n</head>`);
}

function renderPage(template, { title, description, path, image, type = "website", noindex = false, jsonLd = null, bodyHtml }) {
    const canonicalUrl = `${SITE_URL}${path === "/" ? "/" : path}`;
    const imageUrl = absoluteUrl(image);
    let html = template;

    html = html.replace(/<title>.*?<\/title>/is, `<title>${escapeHtml(title)}</title>`);
    html = setMetaContent(html, "name", "description", description);
    html = setMetaContent(html, "name", "robots", noindex ? "noindex, follow" : "index, follow, max-image-preview:large");
    html = setMetaContent(html, "property", "og:title", title);
    html = setMetaContent(html, "property", "og:description", description);
    html = setMetaContent(html, "property", "og:type", type);
    html = setMetaContent(html, "property", "og:url", canonicalUrl);
    if (imageUrl !== DEFAULT_IMAGE) {
        html = html.replace(/<meta\s+property="og:image:(width|height)"[^>]*>\n?/gi, "");
    }
    html = setMetaContent(html, "property", "og:image", imageUrl);
    html = setMetaContent(html, "property", "og:image:secure_url", imageUrl);
    if (/\.(jpe?g)(\?|#|$)/i.test(imageUrl)) {
        html = setMetaContent(html, "property", "og:image:type", "image/jpeg");
    } else if (/\.png(\?|#|$)/i.test(imageUrl)) {
        html = setMetaContent(html, "property", "og:image:type", "image/png");
    } else if (/\.webp(\?|#|$)/i.test(imageUrl)) {
        html = setMetaContent(html, "property", "og:image:type", "image/webp");
    }
    html = setMetaContent(html, "name", "twitter:title", title);
    html = setMetaContent(html, "name", "twitter:description", description);
    html = setMetaContent(html, "name", "twitter:image", imageUrl);

    const canonicalTag = `<link rel="canonical" href="${canonicalUrl}">`;
    html = /<link\s+rel="canonical"[^>]*>/i.test(html)
        ? html.replace(/<link\s+rel="canonical"[^>]*>/i, () => canonicalTag)
        : html.replace("</head>", () => `    ${canonicalTag}\n</head>`);

    if (jsonLd) {
        const jsonLdTag = `<script type="application/ld+json" data-prerender="true">${JSON.stringify(jsonLd).replaceAll("</script>", "<\\/script>")}</script>`;
        html = html.replace("</head>", () => `    ${jsonLdTag}\n</head>`);
    }

    html = html.replace(/<div id="root">[\s\S]*<\/div>(\s*<\/body>)/, (_match, bodyCloseTag) => `<div id="root">\n${bodyHtml}\n</div>${bodyCloseTag}`);

    return html;
}

function writePage(path, html) {
    const filePath = path === "/" ? join(distDirectory, "index.html") : join(distDirectory, path, "index.html");

    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, html, "utf8");
}

// Keep these FAQ lists in sync with the matching page component.
const serviceFaqs = [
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

const financeFaqs = [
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

const fitnessFaqs = [
    {
        question: "Which fitness and swimming programs does Robarol offer?",
        answer:
            "Robarol offers model personal training, regular personal training, competitive swimming coaching, and beginner swimming sessions. Each program is a one-to-one service tailored to your current level and goal."
    },
    {
        question: "What are the training rates?",
        answer:
            "Regular personal training is $90 per hour, model personal training is $200 per hour, competitive swimming is $250 per hour, and beginner swimming is $350 for 5 sessions. Confirm availability and scheduling when you inquire."
    },
    {
        question: "Can swimming support be included with personal training?",
        answer:
            "Yes. Swimming support can be included where needed. Tell Robarol the fitness goal you want first, and your current level, so the next step can be guided."
    },
    {
        question: "How do I start training or swimming coaching?",
        answer:
            "Send an inquiry through the contact page or WhatsApp. Share the program you want, your current level, your preferred schedule, and any goal you have in mind."
    }
];

function faqJsonLd(items) {
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
    };
}

function faqBodyHtml(items) {
    const entries = items
        .map((item) => `<dt>${escapeHtml(item.question)}</dt><dd>${escapeHtml(item.answer)}</dd>`)
        .join("");

    return `<h2>Frequently asked questions</h2><dl>${entries}</dl>`;
}

function articleJsonLd(title, description, path) {
    const url = `${SITE_URL}${path}`;

    return {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: title,
        description,
        url,
        mainEntityOfPage: url,
        publisher: {
            "@type": "Organization",
            name: SITE_NAME,
            url: `${SITE_URL}/`,
            logo: `${SITE_URL}/assets/robarol-logo.png`
        }
    };
}

function staticPages(listings) {
    const featured = listings.filter((listing) => listing.status === "available").slice(0, 12);

    return [
        {
            path: "/",
            title: "Robarol | Luxury Cars, Yachts & Finance in Singapore",
            description:
                "Robarol Singapore: luxury cars, yachts and properties with clear pricing and direct inquiry, plus finance and loan support for private and commercial buyers.",
            bodyHtml: [
                `<main>`,
                `<h1>Robarol — luxury cars, yachts and finance in Singapore</h1>`,
                `<p>Browse verified listings with clear pricing, key details and direct inquiry.</p>`,
                `<p><a href="/inventory">View listings</a> · <a href="/services">Yachts &amp; automobiles</a> · <a href="/finance">Finance &amp; loans</a> · <a href="/contact">Contact Robarol</a></p>`,
                featured.length > 0 ? `<h2>Available listings</h2>${listingLinksHtml(featured)}` : "",
                `</main>`
            ].join("\n")
        },
        {
            path: "/inventory",
            title: "Cars, Yachts & Properties for Sale in Singapore | Robarol",
            description:
                "Browse verified automobiles, yachts and properties in Singapore with clear asking prices and direct inquiry. Finance support available for selected purchases.",
            bodyHtml: [
                `<main>`,
                `<h1>Browse verified automobiles, yachts and properties available for direct inquiry.</h1>`,
                `<p><a href="/inventory?category=automobiles">Automobiles</a> · <a href="/inventory?category=yachts">Yachts</a> · <a href="/inventory?category=properties">Properties</a></p>`,
                listings.length > 0 ? listingLinksHtml(listings) : `<p>New listings are added regularly. <a href="/contact">Contact Robarol</a> to register your interest.</p>`,
                `</main>`
            ].join("\n")
        },
        {
            path: "/services",
            title: "Services — Yachts, Automobiles, Finance & Visa Support | Robarol",
            description:
                "Direct sourcing and support for automobile and yacht inquiries, plus business development, finance and loans, and visa support for foreigners in Singapore.",
            jsonLd: faqJsonLd(serviceFaqs),
            bodyHtml: `<main><h1>Sourcing and follow-through.</h1><p>Direct sourcing and support for selected automobile, yacht, business and fitness inquiries.</p><h2>Yachts &amp; Automobiles</h2><p>Direct sourcing and support for selected automobile and yacht inquiries. <a href="/inventory">View listings</a></p><h2>Business Development</h2><p>Business guidance and support around selected commercial opportunities.</p><h2>Finance &amp; Loans</h2><p>Finance support for home, business, personal, car and yacht requests. <a href="/finance">Finance support</a></p><h2>Visa &amp; PR Support</h2><p>Visa, employment pass, PR and foreign business setup support.</p><p><a href="/contact">Start an inquiry</a> · <a href="/fitness">Fitness training</a></p>${faqBodyHtml(serviceFaqs)}</main>`
        },
        {
            path: "/finance",
            title: "Car & Yacht Loans in Singapore | Finance Support | Robarol",
            description:
                "Finance support for selected automobile, yacht, property, business and personal loan inquiries in Singapore. Start a direct finance inquiry with Robarol.",
            jsonLd: faqJsonLd(financeFaqs),
            bodyHtml: `<main><h1>Start a finance inquiry.</h1><p>Finance support for selected automobile, property and business inquiries.</p><h2>Cars &amp; Yachts Loans</h2><p>Finance support for selected automobile and yacht purchases. <a href="/inventory">Browse listings</a></p><h2>Home Loans</h2><p>Support for selected home loan inquiries and next-step guidance.</p><h2>Business &amp; Personal Loans</h2><p>A direct route for business and personal finance discussions.</p><p><a href="/contact">Start a finance inquiry</a></p>${faqBodyHtml(financeFaqs)}</main>`
        },
        {
            path: "/fitness",
            title: "Personal Fitness Training & Swimming Coaching | Robarol",
            description:
                "One-to-one personal training and swimming coaching in Singapore: model training, regular training, competitive swimming and beginner swimming sessions.",
            jsonLd: faqJsonLd(fitnessFaqs),
            bodyHtml: `<main><h1>Personal fitness training with swimming support.</h1><p>Model personal training ($200/hr), regular personal training ($90/hr), competitive swimming ($250/hr), and beginner swimming ($350 for 5 sessions) with direct inquiry for availability and scheduling.</p><p><a href="/contact">Inquire about training</a></p>${faqBodyHtml(fitnessFaqs)}</main>`
        },
        {
            path: "/about",
            title: "About Robarol (Lats) | Yachts, Automobiles & Finance, Singapore",
            description:
                "Meet Robarol in Singapore: direct support for yacht and automobile purchases, finance and loan guidance, business development, and visa and PR support.",
            bodyHtml: `<main><h1>Lats (Robarol)</h1><p>Yachts &amp; automobiles, finance &amp; loans, business development and support for foreigners.</p><p>Robarol supports yacht and automobile clients with business consulting, finance and loan guidance, plus visa, PR and foreigner business setup support.</p><h2>How Robarol works</h2><p>Robarol serves private and commercial clients in Singapore by phone, WhatsApp, and email. Pick a listing or service, send the details, then confirm next steps directly with Robarol.</p><p><a href="/inventory">View listings</a> · <a href="/finance">Finance support</a> · <a href="/fitness">Fitness training</a> · <a href="/contact">Contact Robarol</a></p></main>`
        },
        {
            path: "/contact",
            title: "Contact Robarol | Car, Yacht & Finance Inquiries in Singapore",
            description:
                "Contact Robarol in Singapore for automobile and yacht inquiries, finance and loan support, business assistance, or visa and relocation support.",
            bodyHtml: `<main><h1>Contact &amp; inquiry.</h1><p>Robarol serves private and commercial clients in Singapore by phone, WhatsApp, and email. Email <a href="mailto:${COMPANY_EMAIL}">${COMPANY_EMAIL}</a> or call <a href="tel:+6580868730">${COMPANY_PHONE_DISPLAY}</a>.</p><h2>Before you inquire</h2><ul><li>For a car, yacht, or property, include the listing name and asking price you saw.</li><li>For finance, include the listing or loan type and the amount you have in mind, if known.</li><li>For training, include the program, your current level, and your preferred schedule.</li><li>For visa or business support, briefly share your situation and your goal.</li></ul><p><a href="https://wa.me/${COMPANY_WHATSAPP}" target="_blank" rel="noreferrer">Message on WhatsApp</a> · <a href="/inventory">Browse listings</a></p></main>`
        },
        {
            path: "/guides/buying-a-coe-car-in-singapore",
            title: "Buying a COE Car in Singapore: What to Check Before You Pay | Robarol",
            description:
                "A practical guide to buying a COE car in Singapore: COE renewal and expiry, total running budget, financing basics, and the checks to make before viewing.",
            type: "article",
            jsonLd: articleJsonLd(
                "Buying a COE Car in Singapore: What to Check Before You Pay",
                "A practical guide to buying a COE car in Singapore: COE renewal and expiry, total running budget, financing basics, and the checks to make before viewing.",
                "/guides/buying-a-coe-car-in-singapore"
            ),
            bodyHtml: `<main><h1>Buying a COE car in Singapore</h1><h2>What a COE car is</h2><p>A COE car is a car whose Certificate of Entitlement (COE) is approaching expiry or close to the end of its 10-year entitlement. The shorter remaining entitlement is the trade-off, so check the exact COE expiry date first.</p><h2>Budget for the total cost, not the sticker price</h2><p>Your real budget includes the purchase price, insurance, road tax, servicing, and repairs. If you renew the COE later, that premium is separate from the purchase price.</p><h2>Financing a COE car</h2><p>Lenders look closely at the remaining COE period and the loan tenure. Robarol provides finance support for selected automobile purchases, and final approval always depends on the lender.</p><h2>Checks to make before you view</h2><p>Ask for the registration date, COE expiry date, mileage, number of previous owners, and recent servicing records. On viewing, check cold-start behaviour, gearbox smoothness, leaks, and air-conditioning cooling.</p><p><a href="/inventory?category=automobiles">Browse automobiles</a> · <a href="/finance">Finance support</a> · <a href="/contact">Contact Robarol</a></p></main>`
        },
        {
            path: "/guides/yacht-buying-and-loan-singapore",
            title: "Buying a Yacht in Singapore: Costs, Checks, and Loan Basics | Robarol",
            description:
                "A practical guide to buying a yacht or boat in Singapore: total ownership costs, survey and document checks, marina berthing, and how yacht financing works.",
            type: "article",
            jsonLd: articleJsonLd(
                "Buying a Yacht in Singapore: Costs, Checks, and Loan Basics",
                "A practical guide to buying a yacht or boat in Singapore: total ownership costs, survey and document checks, marina berthing, and how yacht financing works.",
                "/guides/yacht-buying-and-loan-singapore"
            ),
            bodyHtml: `<main><h1>Buying a yacht in Singapore</h1><h2>Budget for ownership, not just the purchase price</h2><p>A realistic budget includes marina berthing, insurance, routine servicing, fuel, and a maintenance reserve. Confirm where the boat will be kept before you commit.</p><h2>Checks and documents before you pay</h2><p>Confirm ownership documents, licence status where applicable, any outstanding finance, and what equipment the sale includes. A pre-purchase survey by a qualified marine surveyor is strongly recommended for used boats.</p><h2>How yacht financing works</h2><p>Yacht loans are usually secured against the boat, and lenders assess the boat and your income and credit profile. Robarol provides finance support for selected yacht purchases, and final approval always depends on the lender.</p><h2>Viewing questions worth asking</h2><p>Ask about engine hours, last major service, recent repairs, and antifouling date. Check passenger capacity and licensing limits for how you plan to use the boat.</p><p><a href="/inventory?category=yachts">Browse yachts</a> · <a href="/finance">Yacht loan support</a> · <a href="/contact">Contact Robarol</a></p></main>`
        }
    ];
}

function buildSitemap(listings) {
    const entries = [
        { path: "/", changefreq: "weekly", priority: "1.0" },
        { path: "/inventory", changefreq: "daily", priority: "0.9" },
        { path: "/services", changefreq: "monthly", priority: "0.7" },
        { path: "/finance", changefreq: "monthly", priority: "0.8" },
        { path: "/fitness", changefreq: "monthly", priority: "0.6" },
        { path: "/about", changefreq: "monthly", priority: "0.6" },
        { path: "/contact", changefreq: "monthly", priority: "0.7" },
        { path: "/guides/buying-a-coe-car-in-singapore", changefreq: "monthly", priority: "0.7" },
        { path: "/guides/yacht-buying-and-loan-singapore", changefreq: "monthly", priority: "0.7" },
        ...listings.map((listing) => ({
            path: getListingPath(listing),
            changefreq: listing.status === "available" ? "weekly" : "monthly",
            priority: listing.status === "available" ? "0.8" : "0.5",
            lastmod: listing.updatedAt ? String(listing.updatedAt).slice(0, 10) : null
        }))
    ];

    const urls = entries
        .map((entry) => {
            const lastmod = entry.lastmod && /^\d{4}-\d{2}-\d{2}$/.test(entry.lastmod) ? `\n    <lastmod>${entry.lastmod}</lastmod>` : "";

            return `  <url>\n    <loc>${SITE_URL}${entry.path === "/" ? "/" : entry.path}</loc>${lastmod}\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`;
        })
        .join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function main() {
    const templatePath = join(distDirectory, "index.html");

    if (!existsSync(templatePath)) {
        throw new Error(`Build output not found at ${templatePath}. Run vite build first.`);
    }

    const template = readFileSync(templatePath, "utf8");
    let listings = [];

    try {
        listings = await fetchPublicListings();
    } catch (error) {
        console.warn(`[prerender] Could not load listings (${error.message}); generating static pages only.`);
    }

    for (const page of staticPages(listings)) {
        writePage(page.path, renderPage(template, page));
    }

    for (const listing of listings) {
        const path = getListingPath(listing);
        const title = `${getListingSeoTitle(listing)} | ${SITE_NAME}`;
        const description = `${listing.title} at Robarol Singapore. Asking price S$${formatPrice(listing.price)}. ${listing.shortDescription}`.slice(0, 200);

        writePage(
            path,
            renderPage(template, {
                title,
                description,
                path,
                image: listing.mainImage,
                type: "product",
                jsonLd: buildListingJsonLd(listing),
                bodyHtml: listingBodyHtml(listing, listings)
            })
        );
    }

    writeFileSync(
        join(distDirectory, "404.html"),
        renderPage(template, {
            title: "Page Not Found | Robarol",
            description: "This page could not be found. Browse Robarol listings for cars, yachts and properties in Singapore.",
            path: "/404",
            noindex: true,
            bodyHtml: `<main><h1>Page not found.</h1><p>Return home or continue browsing the active listings.</p><p><a href="/">Go home</a> · <a href="/inventory">View listings</a></p></main>`
        }),
        "utf8"
    );

    writeFileSync(join(distDirectory, "sitemap.xml"), buildSitemap(listings), "utf8");

    console.log(`[prerender] Wrote ${staticPages(listings).length} static pages, ${listings.length} listing pages, 404.html, and sitemap.xml.`);
}

await main();

