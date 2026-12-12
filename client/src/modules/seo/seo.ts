import { useEffect } from "react";

export const SITE_URL = "https://www.robarol.com";
export const SITE_NAME = "Robarol";

export const DEFAULT_SEO_IMAGE = `${SITE_URL}/assets/hero-lifestyle-marketplace.jpg`;
export const DEFAULT_DESCRIPTION =
    "Robarol Singapore: luxury cars, yachts and properties with clear pricing and direct inquiry, plus finance and loan support for private and commercial buyers.";

interface PageSeoOptions {
    title: string;
    description?: string;
    path: string;
    image?: string;
    type?: "website" | "product" | "article";
    noindex?: boolean;
    jsonLd?: unknown;
}

function absoluteUrl(value: string) {
    return value.startsWith("http://") || value.startsWith("https://") ? value : `${SITE_URL}${value.startsWith("/") ? "" : "/"}${value}`;
}

function upsertMeta(selector: string, attributes: Record<string, string>) {
    let element = document.head.querySelector<HTMLMetaElement>(selector);

    if (!element) {
        element = document.createElement("meta");
        document.head.appendChild(element);
    }

    for (const [name, value] of Object.entries(attributes)) {
        element.setAttribute(name, value);
    }
}

function upsertCanonical(href: string) {
    let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (!element) {
        element = document.createElement("link");
        element.rel = "canonical";
        document.head.appendChild(element);
    }

    element.href = href;
}

export interface FaqItem {
    question: string;
    answer: string;
}

export function buildFaqJsonLd(items: FaqItem[]) {
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
                "@type": "Answer",
                text: item.answer
            }
        }))
    };
}

export function buildArticleJsonLd({ title, description, path }: Pick<PageSeoOptions, "title" | "description" | "path">) {
    const url = `${SITE_URL}${path}`;

    return {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: title,
        description: description ?? DEFAULT_DESCRIPTION,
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

export function usePageSeo({ title, description = DEFAULT_DESCRIPTION, path, image, type = "website", noindex = false, jsonLd }: PageSeoOptions) {
    const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : null;

    useEffect(() => {
        const canonicalUrl = `${SITE_URL}${path === "/" ? "/" : path}`;
        const imageUrl = absoluteUrl(image ?? DEFAULT_SEO_IMAGE);

        document.title = title;
        upsertCanonical(canonicalUrl);
        upsertMeta('meta[name="description"]', { name: "description", content: description });
        upsertMeta('meta[name="robots"]', {
            name: "robots",
            content: noindex ? "noindex, follow" : "index, follow, max-image-preview:large"
        });
        upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
        upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
        upsertMeta('meta[property="og:type"]', { property: "og:type", content: type });
        upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });
        upsertMeta('meta[property="og:image"]', { property: "og:image", content: imageUrl });
        upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
        upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
        upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: imageUrl });

        const existingScript = document.getElementById("page-json-ld");

        if (!jsonLdText) {
            existingScript?.remove();
            return undefined;
        }

        const script = document.createElement("script");
        script.id = "page-json-ld";
        script.type = "application/ld+json";
        script.textContent = jsonLdText;
        existingScript?.replaceWith(script) ?? document.head.appendChild(script);

        return () => {
            script.remove();
        };
    }, [title, description, path, image, type, noindex, jsonLdText]);
}
