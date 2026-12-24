import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "IBPS & GATE Photo Resizer",
  "Resize IBPS PO/Clerk/SBI photos (200x230 px, 20–50 KB), GATE/JAM photos (480x640 px, 10–200 KB), and bank/GATE signatures directly in your browser.",
  "/ibps-gate-photo-resizer/"
);

const faqs = [
  {
    question: "What pixel size should I use for GATE and IIT JAM vs IBPS?",
    answer:
      "GATE and JAM use a 3:4 portrait box (480 × 640 px, 10–200 KB JPEG) and a wide 560 × 160 px signature box, while IBPS banking forms use 200 × 230 px (20–50 KB) and 140 × 60 px (10–20 KB).",
  },
  {
    question: "Does FormFit keep my signature strokes sharp inside 560 × 160 px?",
    answer:
      "Yes. Signature mode defaults to Fit + Padding so your signature is never cropped, and optionally cleans grey phone-camera paper backgrounds before JPEG encoding.",
  },
];

export default function IbpsGateResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit IBPS & GATE Photo Resizer",
          url: `${SITE_URL}/ibps-gate-photo-resizer/`,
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
      <SiteHeader activePath="/photo-resizer/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="IBPS & GATE Photo Resizer" path="/ibps-gate-photo-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            IBPS PO / Clerk • SBI • RBI • GATE • JAM
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            IBPS, SBI Banking &amp; GATE Photo / Signature Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-loaded to <strong>IBPS / SBI Banking</strong> (200 × 230 px, 20–50 KB). Switch
            the Preset dropdown to <strong>GATE / JAM</strong> (480 × 640 px) or switch Mode to{" "}
            <strong>Signature</strong> for IBPS (140 × 60 px) or GATE (560 × 160 px).
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-ibps"
          routePath="/ibps-gate-photo-resizer/"
        />

        <section className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div>
            <h2 className="text-lg font-bold text-ink">
              IBPS Banking vs GATE / JAM Upload Comparison
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-line text-inksoft">
                  <tr>
                    <th className="py-2 pr-4 font-semibold">Exam</th>
                    <th className="py-2 pr-4 font-semibold">Photo Pixels &amp; KB</th>
                    <th className="py-2 pr-4 font-semibold">Signature Pixels &amp; KB</th>
                    <th className="py-2 font-semibold">Format</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-ink">
                  <tr>
                    <td className="py-2 pr-4 font-medium">IBPS / SBI / RBI</td>
                    <td className="py-2 pr-4">200 × 230 px • 20–50 KB</td>
                    <td className="py-2 pr-4">140 × 60 px • 10–20 KB</td>
                    <td className="py-2">JPEG</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium">GATE / IIT JAM</td>
                    <td className="py-2 pr-4">480 × 640 px • 10–200 KB</td>
                    <td className="py-2 pr-4">560 × 160 px • 5–200 KB</td>
                    <td className="py-2">JPEG</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-inksoft">
              Always cross-check your active brochure. For left thumb impressions and handwritten declarations, open{" "}
              <Link href="/banking-ibps-sbi-photo-resizer/" className="font-semibold text-indigo underline">
                Banking 4-in-1 Resizer
              </Link>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/banking-ibps-sbi-photo-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              IBPS / SBI 4-in-1 →
            </Link>
            <Link href="/signature-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Signature Resizer →
            </Link>
            <Link href="/resize-image-to-50kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize to 50 KB →
            </Link>
            <Link href="/guides/passport-photo-requirements/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Photo Framing Guide →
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
