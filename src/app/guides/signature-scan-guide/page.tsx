import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "How to Scan and Resize a Signature",
  "How to photograph a pen signature cleanly, avoid black-box alpha errors when converting PNG to JPEG, and fit 140x60 px within 10–20 KB.",
  "/guides/signature-scan-guide/"
);

export default function SignatureScanGuidePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: "Clean Signature Scans & JPEG Flattening",
          description:
            "How to scan a pen signature on white paper, flatten transparent PNGs cleanly for JPEG uploads, and hit 10–20 KB targets.",
          url: `${SITE_URL}/guides/signature-scan-guide/`,
          mainEntityOfPage: `${SITE_URL}/guides/signature-scan-guide/`,
          image: `${SITE_URL}/og-image.png`,
          inLanguage: "en-IN",
          author: { "@type": "Organization", name: "FormFit India", url: `${SITE_URL}/` },
          publisher: { "@type": "Organization", name: "FormFit India", url: `${SITE_URL}/` },
        }}
      />
      <SiteHeader activePath="/guides/" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs label="How to Scan and Resize a Signature" path="/guides/signature-scan-guide/" />
        <Link href="/guides/" className="text-xs font-semibold text-indigo hover:underline">
          ← All Guides
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">
          Clean Signature Scans &amp; JPEG Flattening
        </h1>
        <p className="mt-2 text-sm text-inksoft">
          Signature boxes are tiny (often 140 × 60 px, 10–20 KB). Two common mistakes cause
          rejections: unflattened transparent PNGs turning solid black, and dark grey phone shadows.
        </p>

        {/* Custom SVG Diagram */}
        <figure className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-card">
          <svg
            viewBox="0 0 640 230"
            role="img"
            aria-label="Illustration comparing unflattened black JPEG error versus white flattened signature and clean ink enhancement"
            className="w-full"
          >
            <rect width="640" height="230" rx="14" fill="#FAF7F2" />

            {/* Unflattened transparent -> black JPEG trap */}
            <g transform="translate(28, 28)">
              <rect width="176" height="120" rx="8" fill="#18181B" stroke="#EF4444" strokeWidth="2" />
              <path
                d="M28 74c18-32 34 10 52-18 14-22 24 22 44-4 10-12 18 14 26 8"
                fill="none"
                stroke="#0F172A"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <text x="88" y="148" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B91C1C">
                Trap: Alpha → Black JPEG
              </text>
            </g>

            {/* Grey shadow phone scan */}
            <g transform="translate(232, 28)">
              <rect width="176" height="120" rx="8" fill="#A8A29E" stroke="#D6D3D1" strokeWidth="2" />
              <path
                d="M28 74c18-32 34 10 52-18 14-22 24 22 44-4 10-12 18 14 26 8"
                fill="none"
                stroke="#334155"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <text x="88" y="148" textAnchor="middle" fontSize="12" fontWeight="700" fill="#9A3412">
                Dim grey paper shadow
              </text>
            </g>

            {/* Clean white-flattened & ink-boosted */}
            <g transform="translate(436, 28)">
              <rect width="176" height="120" rx="8" fill="#FFFFFF" stroke="#3730A3" strokeWidth="2.5" />
              <path
                d="M28 74c18-32 34 10 52-18 14-22 24 22 44-4 10-12 18 14 26 8"
                fill="none"
                stroke="#1E293B"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <text x="88" y="148" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065F46">
                Clean white + crisp ink
              </text>
            </g>
          </svg>
          <figcaption className="mt-3 text-xs text-inksoft">
            FormFit India composites transparent pixels over solid #FFFFFF before JPEG encoding
            and offers an optional paper-cleanup filter for phone photos.
          </figcaption>
        </figure>

        <article className="mt-8 space-y-5 text-sm leading-relaxed text-ink">
          <section>
            <h2 className="text-lg font-bold">1. Use Fit + Padding instead of Crop-to-Fill</h2>
            <p className="mt-1 text-inksoft">
              Because signatures vary wildly in width-to-height ratio, Crop-to-Fill can slice
              off the first or last letter. <strong>Fit + Padding</strong> scales the entire
              signature inside the exact box with clean white margins.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">2. Preview JPEG Flatten for transparent PNGs</h2>
            <p className="mt-1 text-inksoft">
              If you made a transparent signature on a drawing app or stylus, JPEG cannot store
              transparency. FormFit automatically previews the white flattened box so you can verify
              dark ink contrast before exporting.
            </p>
          </section>
        </article>

        <div className="mt-8 rounded-2xl bg-indigo-soft p-5">
          <p className="text-sm font-bold text-indigo-deep">
            Try it with your signature or our transparent sample
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/signature-resizer/"
              className="inline-block rounded-xl bg-indigo px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-deep"
            >
              Open Signature Resizer →
            </Link>
            <Link
              href="/resize-image-to-20kb/"
              className="inline-block rounded-xl border border-indigo/30 bg-surface px-4 py-2 text-xs font-semibold text-indigo-deep hover:border-indigo"
            >
              Resize to 20 KB →
            </Link>
            <Link
              href="/banking-ibps-sbi-photo-resizer/"
              className="inline-block rounded-xl border border-indigo/30 bg-surface px-4 py-2 text-xs font-semibold text-indigo-deep hover:border-indigo"
            >
              IBPS / SBI 4-in-1 →
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
