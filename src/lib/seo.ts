import type { Metadata } from "next";
import { SITE_URL } from "./site-url";

export const SITE_NAME = "FormFit India";
export const LAST_MODIFIED_ISO = "2026-12-24";

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  keywords?: string[],
  imageAlt?: string
): Metadata {
  const canonical = path === "/" ? "/" : `${path.replace(/\/+$/, "")}/`;
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const isPdfRoute =
    canonical === "/pdf-tools/" ||
    canonical.endsWith("-to-pdf/") ||
    canonical.startsWith("/pdf-to-");
  const resolvedAlt =
    imageAlt ||
    (isPdfRoute
      ? `${fullTitle} — In-Browser PDF Converter Tool`
      : `${fullTitle} — In-Browser Photo, Signature & KB Tool`);
  const cleanKeywords = keywords
    ? Array.from(new Set(keywords.map((k) => k.trim()).filter(Boolean))).slice(0, 8)
    : undefined;

  return {
    title: { absolute: fullTitle },
    description,
    ...(cleanKeywords && cleanKeywords.length > 0 ? { keywords: cleanKeywords } : {}),
    alternates: {
      canonical,
      languages: {
        "en-IN": canonical,
        "x-default": canonical,
      },
    },
    openGraph: {
      type: "website",
      title: fullTitle,
      description,
      url: `${SITE_URL}${canonical}`,
      siteName: SITE_NAME,
      locale: "en_IN",
      alternateLocale: ["en_US", "en_GB"],
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: resolvedAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [
        {
          url: "/og-image.png",
          alt: resolvedAlt,
        },
      ],
    },
  };
}

export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: ["Form Fit", "FormFit", "Form Fit India"],
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/icon-512.png`,
      width: 512,
      height: 512,
    },
    sameAs: ["https://github.com/Mr-Flawless24/formfit-india"],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "support@formfitindia.in",
      availableLanguage: ["English", "Hindi"],
    },
    areaServed: "IN",
  };
}

export function webApplicationJsonLd(opts: {
  name: string;
  path: string;
  description: string;
  featureList?: string[];
}): Record<string, unknown> {
  const canonical = opts.path === "/" ? "/" : `${opts.path.replace(/\/+$/, "")}/`;
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: opts.name,
    url: `${SITE_URL}${canonical}`,
    description: opts.description,
    applicationCategory: "UtilityApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires a modern browser with HTML5 Canvas support",
    inLanguage: "en-IN",
    isAccessibleForFree: true,
    screenshot: `${SITE_URL}/og-image.png`,
    publisher: { "@id": `${SITE_URL}/#organization` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    ...(opts.featureList && opts.featureList.length > 0
      ? { featureList: opts.featureList }
      : {}),
  };
}

export function faqJsonLd(
  faqs: Array<{ question: string; answer: string }>
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

export function howToJsonLd(opts: {
  name: string;
  description?: string;
  steps: string[];
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: opts.name,
    ...(opts.description ? { description: opts.description } : {}),
    step: opts.steps.map((text, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: `Step ${idx + 1}`,
      text,
    })),
  };
}

export function techArticleJsonLd(opts: {
  headline: string;
  description: string;
  path: string;
  datePublished?: string;
  dateModified?: string;
}): Record<string, unknown> {
  const canonical = `${opts.path.replace(/\/+$/, "")}/`;
  const url = `${SITE_URL}${canonical}`;
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: opts.headline,
    description: opts.description,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: `${SITE_URL}/og-image.png`,
    inLanguage: "en-IN",
    datePublished: opts.datePublished || "2026-06-01",
    dateModified: opts.dateModified || LAST_MODIFIED_ISO,
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon-512.png`,
        width: 512,
        height: 512,
      },
    },
  };
}
