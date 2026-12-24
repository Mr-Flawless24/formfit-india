import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { BulkBatchCompressor } from "@/components/editor/BulkBatchCompressor";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata(
  "Bulk Image Compressor in KB",
  "Compress multiple images with a shared KB limit in your browser. Review each file and download the results. No account or server upload required.",
  "/bulk-image-resizer-in-kb/"
);

const faqs = [
  {
    question: "Are my batch-compressed photos uploaded anywhere?",
    answer:
      "No. Every image in the queue is decoded, resized, and compressed locally in browser memory, so personal documents and ID scans stay on your device.",
  },
  {
    question: "What if one photo looks too blurry at a strict shared KB ceiling?",
    answer:
      "Review each file's reported KB and dimensions after processing. For high-detail scans or certificates, raise Max KB or open the single-image compressor to tune pixels separately.",
  },
];

export default function BulkImageResizerInKbPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit Bulk Image Resizer in KB",
          url: `${SITE_URL}/bulk-image-resizer-in-kb/`,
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
        <Breadcrumbs label="Bulk Image Compressor in KB" path="/bulk-image-resizer-in-kb/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            Batch Multi-File Processing • Zero Server Uploads • Instant Download All
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Bulk Image Resizer in KB — Multiple Image Compressor Online
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">
            Select or drop multiple JPG, PNG, or WebP images at once, pick a target Max KB (e.g.
            20 KB, 50 KB, 100 KB, or 200 KB), verify every output size cleanly, and download all
            files together privately inside your browser.
          </p>
        </div>

        <BulkBatchCompressor />

        <section className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div>
            <h2 className="text-lg font-bold text-ink">
              How Batch KB Compression Works
            </h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-inksoft sm:text-sm">
              <li>Drop or choose multiple JPG, PNG, or WebP files from your device.</li>
              <li>Pick one shared Max KB limit and output format for the whole batch.</li>
              <li>Check each file&rsquo;s verified byte size and download individually or all together.</li>
            </ol>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/sheet-workspace/" className="rounded-lg border border-indigo/30 bg-indigo-soft px-3 py-1.5 font-semibold text-indigo-deep">
              16:9 / 9:16 Combined Photo + Signature Sheet →
            </Link>
            <Link href="/reduce-image-size-in-kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo">
              Single Image Reducer in KB →
            </Link>
            <Link href="/mb-to-kb-image-converter/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo">
              MB to KB Image Converter →
            </Link>
            <Link href="/guides/compress-without-blur/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo">
              Compress Without Blur Guide →
            </Link>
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
