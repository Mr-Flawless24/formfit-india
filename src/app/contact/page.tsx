import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Contact FormFit India",
  "Report updated exam photo or signature specs, browser compatibility bugs, accessibility issues, or privacy questions to FormFit India.",
  "/contact/"
);

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact FormFit India",
          url: `${SITE_URL}/contact/`,
          inLanguage: "en-IN",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs label="Contact" path="/contact/" />
        <h1 className="text-3xl font-bold tracking-tight text-ink">Contact</h1>
        <div className="mt-6 space-y-5 rounded-2xl border border-line bg-surface p-6 text-sm leading-relaxed text-inksoft shadow-card">
          <p>
            Need to report a changed exam portal specification, browser compatibility issue,
            or accessibility gap? Send the details below so we can review and update the preset.
          </p>
          <p className="text-ink">
            <strong>Support &amp; Preset Corrections:</strong>{" "}
            <a
              href="mailto:support@formfitindia.in"
              className="text-indigo underline hover:text-indigo-deep"
            >
              support@formfitindia.in
            </a>
          </p>
          <div>
            <h2 className="text-base font-bold text-ink">What to Include</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>Exam or portal name and link to the active official notification.</li>
              <li>Required width × height (pixels or cm), Min–Max KB range, and image format.</li>
              <li>Your browser and device if reporting a resizing, preview, or download bug.</li>
            </ul>
          </div>
          <p>
            Please do not attach personal identity documents or private photographs in
            emails—describe the technical requirements instead. You can also browse{" "}
            <Link href="/exams/" className="text-indigo underline">
              all current presets
            </Link>{" "}
            or review our{" "}
            <Link href="/privacy/" className="text-indigo underline">
              privacy policy
            </Link>{" "}
            and{" "}
            <Link href="/about/" className="text-indigo underline">
              project background
            </Link>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
