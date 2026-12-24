import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Passport Photo Framing Guide",
  "Illustrated guide to passport and Indian exam photo framing: head height percentage, plain background, EXIF orientation, and exact pixel dimensions.",
  "/guides/passport-photo-requirements/"
);

export default function PassportPhotoGuidePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: "Passport & Exam Photo Framing Requirements",
          description:
            "Illustrated guide to passport and Indian exam photo framing, EXIF orientation, plain backgrounds, and aspect-safe cropping.",
          url: `${SITE_URL}/guides/passport-photo-requirements/`,
          mainEntityOfPage: `${SITE_URL}/guides/passport-photo-requirements/`,
          image: `${SITE_URL}/og-image.png`,
          inLanguage: "en-IN",
          author: { "@type": "Organization", name: "FormFit India", url: `${SITE_URL}/` },
          publisher: { "@type": "Organization", name: "FormFit India", url: `${SITE_URL}/` },
        }}
      />
      <SiteHeader activePath="/guides/" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs label="Passport Photo Framing Guide" path="/guides/passport-photo-requirements/" />
        <Link href="/guides/" className="text-xs font-semibold text-indigo hover:underline">
          ← All Guides
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">
          Passport &amp; Exam Photo Framing Requirements
        </h1>
        <p className="mt-2 text-sm text-inksoft">
          Most form rejections happen not because of megapixels, but because the face
          is too small, rotated by missing EXIF orientation, or squished to a wrong aspect ratio.
        </p>

        {/* Custom SVG Diagram */}
        <figure className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-card">
          <svg
            viewBox="0 0 640 280"
            role="img"
            aria-label="Comparison diagram showing correct passport photo framing versus cropped or squished framing"
            className="w-full"
          >
            <rect width="640" height="280" rx="14" fill="#FAF7F2" />

            {/* Correct frame */}
            <g transform="translate(40, 24)">
              <rect width="160" height="196" rx="8" fill="#FFFFFF" stroke="#3730A3" strokeWidth="2.5" />
              <ellipse cx="80" cy="82" rx="34" ry="44" fill="#E7D3C2" stroke="#3730A3" strokeDasharray="4 3" strokeWidth="1.5" />
              <path d="M26 196c6-38 28-56 54-56s48 18 54 56" fill="#312E81" />
              <line x1="8" y1="22" x2="152" y2="22" stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1="8" y1="132" x2="152" y2="132" stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 3" />
              <text x="80" y="218" textAnchor="middle" fontSize="13" fontWeight="700" fill="#065F46">
                Correct: 60–70% head &amp; shoulders
              </text>
            </g>

            {/* Too far / small face */}
            <g transform="translate(240, 24)">
              <rect width="160" height="196" rx="8" fill="#FFFFFF" stroke="#D6D3D1" strokeWidth="2" />
              <ellipse cx="80" cy="108" rx="18" ry="22" fill="#E7D3C2" />
              <path d="M48 196c4-22 16-34 32-34s28 12 32 34" fill="#57534E" />
              <text x="80" y="218" textAnchor="middle" fontSize="13" fontWeight="600" fill="#9A3412">
                Avoid: face too small (&lt;40%)
              </text>
            </g>

            {/* Stretched aspect ratio */}
            <g transform="translate(440, 24)">
              <rect width="160" height="196" rx="8" fill="#FFFFFF" stroke="#D6D3D1" strokeWidth="2" />
              <ellipse cx="80" cy="82" rx="52" ry="30" fill="#E7D3C2" />
              <path d="M18 196c10-34 34-48 62-48s52 14 62 48" fill="#57534E" />
              <text x="80" y="218" textAnchor="middle" fontSize="13" fontWeight="600" fill="#9A3412">
                Avoid: stretched non-uniform scale
              </text>
            </g>
          </svg>
          <figcaption className="mt-3 text-xs text-inksoft">
            Use Crop-to-Fill with uniform scaling and pan/zoom so the head stays centered
            with ~10% headroom above the hair.
          </figcaption>
        </figure>

        <article className="mt-8 space-y-5 text-sm leading-relaxed text-ink">
          <section>
            <h2 className="text-lg font-bold">1. Never stretch width &amp; height independently</h2>
            <p className="mt-1 text-inksoft">
              A raw phone selfie is usually 3:4 or 9:16, while portals ask for 200 × 230 px
              (roughly 1:1.15). Squeezing 9:16 directly into 200 × 230 distorts facial proportions.
              Always use <strong>Crop-to-Fill</strong> so aspect ratio stays 1:1 natural.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">2. Watch out for mobile EXIF rotation</h2>
            <p className="mt-1 text-inksoft">
              Phone cameras save portraits sideways and store an EXIF Orientation tag (e.g. #6)
              telling viewers to rotate 90°. Older resize scripts ignore EXIF and upload sideways
              faces. FormFit India reads TIFF/EXIF tag <code>0x0112</code> and bakes upright pixels directly.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">3. Plain background &amp; even front lighting</h2>
            <p className="mt-1 text-inksoft">
              Stand facing a window or bright tube light in front of a plain light-colored wall.
              Avoid harsh overhead shadows under the eyes or patterned curtains behind you.
            </p>
          </section>
        </article>

        <div className="mt-8 rounded-2xl bg-indigo-soft p-5">
          <p className="text-sm font-bold text-indigo-deep">
            Ready to frame your photo?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/photo-resizer/"
              className="inline-block rounded-xl bg-indigo px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-deep"
            >
              Open Photo Resizer →
            </Link>
            <Link
              href="/ssc-photo-signature-resizer/"
              className="inline-block rounded-xl border border-indigo/30 bg-surface px-4 py-2 text-xs font-semibold text-indigo-deep hover:border-indigo"
            >
              SSC Preset →
            </Link>
            <Link
              href="/us-visa-passport-photo-resizer/"
              className="inline-block rounded-xl border border-indigo/30 bg-surface px-4 py-2 text-xs font-semibold text-indigo-deep hover:border-indigo"
            >
              US Visa 600×600 →
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
