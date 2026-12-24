import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata(
  "Compress Images Under 20 KB or 50 KB",
  "Shrink photos and signatures under 20 KB, 50 KB, 100 KB, or 200 KB in your browser with binary-search quality tuning and 100% pixel preview.",
  "/compress-image-under-20kb-50kb/"
);

const faqs = [
  {
    question: "How do I choose between a 20 KB, 50 KB, 100 KB, and 200 KB limit?",
    answer:
      "Always use the largest file-size limit allowed by your application portal. Signatures typically use 10–20 KB, passport photos 20–50 KB, and full-page certificates or postcard photos 100–200 KB.",
  },
  {
    question: "Why should I inspect the image at 100% before downloading?",
    answer:
      "Compression artifacts such as blocky edges or soft text can be hidden in a zoomed-out thumbnail. Checking 100% Pixel Inspect lets you confirm faces, dates, and signature strokes remain readable.",
  },
];

export default function CompressUnderKbPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit Exact KB Size Compressor (10 KB to 200 KB)",
          url: `${SITE_URL}/compress-image-under-20kb-50kb/`,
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
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
      <SiteHeader activePath="/compress-image/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="Compress Images Under 20 KB or 50 KB" path="/compress-image-under-20kb-50kb/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            10 KB • 20 KB • 30 KB • 40 KB • 50 KB • 100 KB • 150 KB • 200 KB
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Resize &amp; Reduce Photo Size Under 20 KB, 50 KB, 100 KB, or 200 KB
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">
            Pre-configured to <strong>Under 20 KB</strong>, with instant 1-click Quick Max pills
            for <strong>10 KB, 20 KB, 30 KB, 40 KB, 50 KB, 100 KB, 150 KB, and 200 KB</strong>.
            Check sharpness with <strong>100% Pixel Inspect</strong> before downloading.
          </p>
        </div>

        <EditorApp
          initialMode="compress"
          initialPresetId="compress-under-20kb"
          routePath="/compress-image-under-20kb-50kb/"
        />

        <section className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div>
            <h2 className="text-lg font-bold text-ink">
              Recommended Dimensions &amp; KB Limits by Document Type
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-line text-inksoft">
                  <tr>
                    <th className="py-2 pr-4 font-semibold">KB Target</th>
                    <th className="py-2 pr-4 font-semibold">Best Max Edge</th>
                    <th className="py-2 pr-4 font-semibold">Common Use Case</th>
                    <th className="py-2 font-semibold">Format</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-ink">
                  <tr>
                    <td className="py-2 pr-4 font-medium">10 – 20 KB</td>
                    <td className="py-2 pr-4">140×60 – 600 px</td>
                    <td className="py-2 pr-4">Signatures, thumb impressions, strict thumbnails</td>
                    <td className="py-2">JPEG</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium">20 – 50 KB</td>
                    <td className="py-2 pr-4">200×230 – 800 px</td>
                    <td className="py-2 pr-4">SSC, IBPS, PAN card, and passport portraits</td>
                    <td className="py-2">JPEG</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium">50 – 100 KB</td>
                    <td className="py-2 pr-4">800 – 1200 px</td>
                    <td className="py-2 pr-4">Handwritten declarations, ID proofs, board forms</td>
                    <td className="py-2">JPEG / WebP</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium">100 – 200 KB</td>
                    <td className="py-2 pr-4">1200 – 1600 px</td>
                    <td className="py-2 pr-4">Marksheets, certificates, NTA postcard photos</td>
                    <td className="py-2">JPEG</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink">
              Dedicated Tools by Exact KB Limit
            </h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              <Link href="/resize-image-to-20kb/" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
                Resize Image to 20 KB
              </Link>
              <Link href="/resize-image-to-50kb/" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
                Resize Image to 50 KB
              </Link>
              <Link href="/resize-image-to-100kb/" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
                Resize Image to 100 KB
              </Link>
              <Link href="/resize-image-to-200kb/" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
                Resize Image to 200 KB
              </Link>
              <Link href="/reduce-image-size-in-kb/" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
                Reduce Image Size in KB
              </Link>
              <Link href="/image-resizer-in-kb/" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
                Custom KB Image Resizer
              </Link>
              <Link href="/mb-to-kb-image-converter/" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
                MB to KB Converter
              </Link>
              <Link href="/bulk-image-resizer-in-kb/" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
                Bulk Image Resizer in KB
              </Link>
            </div>
          </div>

          <div className="divide-y divide-line pt-2">
            {faqs.map((f) => (
              <div key={f.question} className="py-3">
                <h3 className="text-sm font-bold text-ink">{f.question}</h3>
                <p className="mt-1 text-xs leading-relaxed text-inksoft">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
