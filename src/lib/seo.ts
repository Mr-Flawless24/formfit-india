import type { Metadata } from "next";
import { SITE_URL } from "./site-url";

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  keywords?: string[]
): Metadata {
  const canonical = path === "/" ? "/" : `${path.replace(/\/+$/, "")}/`;
  const fullTitle = title.includes("FormFit India") ? title : `${title} | FormFit India`;
  return {
    title: { absolute: fullTitle },
    description,
    // Keyword lists are accepted for compatibility but are not emitted.
    alternates: { canonical },
    openGraph: {
      type: "website",
      title: fullTitle,
      description,
      url: `${SITE_URL}${canonical}`,
      siteName: "FormFit India",
      locale: "en_IN",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "FormFit India — Image Resizer in KB & Photo Signature Tool",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/og-image.png"],
    },
  };
}
