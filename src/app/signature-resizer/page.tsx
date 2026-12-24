import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Signature Resizer & Background Cleanup",
  "Resize a signature, clean its paper background, and flatten transparency for JPEG forms. Set dimensions and KB limits, then preview and download.",
  "/signature-resizer/"
);

export default function SignatureResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit Signature Resizer & Background Cleanup",
          url: `${SITE_URL}/signature-resizer/`,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          inLanguage: "en-IN",
          isAccessibleForFree: true,
          screenshot: `${SITE_URL}/og-image.png`,
          publisher: { "@id": `${SITE_URL}/#organization` },
          isPartOf: { "@id": `${SITE_URL}/#website` },
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        }}
      />
      <SiteHeader activePath="/signature-resizer/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="Signature Resizer & Background Cleanup" path="/signature-resizer/" />
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Signature Resizer &amp; Background Cleanup
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Uses Fit + Padding by default so signature strokes are never clipped,
            automatically flattens transparent PNGs onto solid white for JPEG uploads,
            and includes a paper-background cleanup filter.
          </p>
        </div>

        <EditorApp initialMode="signature" routePath="/signature-resizer" />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Signature Upload Quick Reference
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="text-sm font-bold text-ink">SSC / IBPS / UPSC Boxes</h3>
              <p className="mt-1 text-xs leading-relaxed text-inksoft">
                SSC and IBPS commonly expect 140 × 60 px (10–20 KB) JPEG on white paper,
                while NTA uses 280 × 120 px (4–30 KB) and UPSC allows up to 350 × 150 px.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="text-sm font-bold text-ink">Dark Ink on White Paper</h3>
              <p className="mt-1 text-xs leading-relaxed text-inksoft">
                Sign with a black or dark-blue gel pen on unruled white paper, then toggle
                &ldquo;Clean paper background &amp; sharpen ink&rdquo; if indoor lighting left
                a grey tint.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <Link href="/resize-image-to-20kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize Signature to 20 KB →
            </Link>
            <Link href="/banking-ibps-sbi-photo-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              IBPS Thumb &amp; Declaration →
            </Link>
            <Link href="/guides/signature-scan-guide/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Signature Scan Guide →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
