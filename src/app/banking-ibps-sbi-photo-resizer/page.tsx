import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "IBPS & SBI Image Preparation Tools",
  "Resize IBPS and SBI photos (200×230 px, 20–50 KB), signatures, left thumb impressions, and handwritten declarations privately in your browser.",
  "/banking-ibps-sbi-photo-resizer/"
);

export default function BankingExamsResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit IBPS & SBI 4-in-1 Image Resizer",
          url: `${SITE_URL}/banking-ibps-sbi-photo-resizer/`,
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
      <SiteHeader activePath="/exams/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="IBPS & SBI Image Preparation Tools" path="/banking-ibps-sbi-photo-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            IBPS PO • IBPS Clerk • IBPS RRB • SBI • RBI Grade B • LIC AAO
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Banking Exams 4-in-1 Resizer (Photo, Signature, Thumb &amp; Declaration)
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-loaded to IBPS/SBI Photo (200 × 230 px, 20–50 KB). Switch Mode to{" "}
            <strong>Signature</strong> to pick <strong>SSC / IBPS Signature</strong> (140×60 px),{" "}
            <strong>Left Thumb Impression</strong> (240×240 px), or{" "}
            <strong>Handwritten Declaration</strong> (800×400 px).
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-ibps"
          routePath="/banking-ibps-sbi-photo-resizer/"
        />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Official IBPS / SBI 4-Upload Specification Summary
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-line text-inksoft">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Document</th>
                  <th className="py-2 pr-4 font-semibold">Pixels</th>
                  <th className="py-2 pr-4 font-semibold">KB Range</th>
                  <th className="py-2 font-semibold">Where in FormFit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-ink">
                <tr>
                  <td className="py-2 pr-4 font-medium">Photograph</td>
                  <td className="py-2 pr-4">200 × 230 px</td>
                  <td className="py-2 pr-4">20 – 50 KB</td>
                  <td className="py-2">Photo → IBPS / SBI Banking</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Signature</td>
                  <td className="py-2 pr-4">140 × 60 px</td>
                  <td className="py-2 pr-4">10 – 20 KB</td>
                  <td className="py-2">Signature → SSC / IBPS Signature</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Left Thumb Impression</td>
                  <td className="py-2 pr-4">240 × 240 px</td>
                  <td className="py-2 pr-4">20 – 50 KB</td>
                  <td className="py-2">Signature → IBPS / SBI Left Thumb</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Handwritten Declaration</td>
                  <td className="py-2 pr-4">800 × 400 px</td>
                  <td className="py-2 pr-4">50 – 100 KB</td>
                  <td className="py-2">Signature → Handwritten Declaration</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <Link href="/ibps-gate-photo-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              IBPS &amp; GATE Tool →
            </Link>
            <Link href="/signature-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Signature Cleanup Tool →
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
