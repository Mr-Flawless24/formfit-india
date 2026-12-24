import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Photo Resizer in Pixels & CM",
  "Resize photos in pixels or cm, adjust the crop, and choose a file-size limit. Preview and download locally in your browser, without a watermark.",
  "/photo-resizer/"
);

export default function PhotoResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit Photo Resizer in Pixels & CM",
          url: `${SITE_URL}/photo-resizer/`,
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
      <SiteHeader activePath="/photo-resizer/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="Photo Resizer in Pixels & CM" path="/photo-resizer/" />
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Passport &amp; Exam Photo Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Crop-to-fill with live face centering guide, automatic EXIF orientation
            fix, and binary-search JPEG/WebP quality tuning to land inside exact KB limits.
          </p>
        </div>

        <EditorApp initialMode="photo" routePath="/photo-resizer" />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Common Indian Exam Photo Defaults (Verify Official Notification)
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-line text-inksoft">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Portal / Exam</th>
                  <th className="py-2 pr-4 font-semibold">Typical Pixels</th>
                  <th className="py-2 pr-4 font-semibold">Target KB</th>
                  <th className="py-2 font-semibold">Format</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-ink">
                <tr>
                  <td className="py-2 pr-4 font-medium">SSC / IBPS / Banking</td>
                  <td className="py-2 pr-4">200 × 230 px</td>
                  <td className="py-2 pr-4">20 – 50 KB</td>
                  <td className="py-2">JPEG</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">NTA (NEET / JEE / CUET)</td>
                  <td className="py-2 pr-4">200 × 230 px</td>
                  <td className="py-2 pr-4">10 – 200 KB</td>
                  <td className="py-2">JPEG</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">GATE / JAM</td>
                  <td className="py-2 pr-4">480 × 640 px</td>
                  <td className="py-2 pr-4">10 – 200 KB</td>
                  <td className="py-2">JPEG</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Passport / PAN Square</td>
                  <td className="py-2 pr-4">300 × 300 px</td>
                  <td className="py-2 pr-4">20 – 50 KB</td>
                  <td className="py-2">JPEG</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-inksoft">
            Check your current application notice before choosing a preset. File size,
            photo framing, and live-capture requirements can differ between portals.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <Link href="/signature-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Signature Resizer →
            </Link>
            <Link href="/pan-card-passport-photo-resizer-in-kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              PAN Card Photo →
            </Link>
            <Link href="/guides/passport-photo-requirements/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Passport Photo Guide →
            </Link>
            <Link href="/exams/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              All Exam Presets →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
