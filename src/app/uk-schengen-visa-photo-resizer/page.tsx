import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { faqJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "UK & Schengen Visa Photo Resizer",
  "Resize UK, Schengen, Canada, Australia, and UAE visa photos to 35×45 mm (413×531 px) or 420×540 px JPEG privately in your browser.",
  "/uk-schengen-visa-photo-resizer/",
  [
    "uk visa photo resizer",
    "schengen visa photo 35x45 mm",
    "413x531 pixel photo resizer",
    "canada ircc visa photo resizer",
    "uae visa photo size online",
  ]
);

const FAQS = [
  {
    question: "What pixel dimensions equal 35 × 45 mm at 300 DPI for UK and Schengen visas?",
    answer:
      "At 300 DPI, 35 × 45 mm converts to 413 × 531 pixels. FormFit pre-configures this exact aspect ratio so you can crop cleanly without stretching your face.",
  },
  {
    question: "Can I use this tool for Canada IRCC, Australia, and UAE visa photos?",
    answer:
      "Yes. Select the Canada / Australia / UAE preset (420 × 540 px) or enter custom pixels and KB ceilings required by your specific immigration portal.",
  },
  {
    question: "What background color is accepted for UK and Schengen digital visa photos?",
    answer:
      "Most UK and Schengen portals require a plain light grey or cream/off-white background free of shadows, patterns, or objects behind your head.",
  },
];

export default function UkSchengenVisaPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={webApplicationJsonLd({
          name: "FormFit UK & Schengen Visa Photo Resizer",
          path: "/uk-schengen-visa-photo-resizer/",
          description:
            "Resize UK, Schengen, Canada, Australia, and UAE visa photos to 35×45 mm (413×531 px) or 420×540 px JPEG privately in your browser.",
          featureList: [
            "35×45 mm (413×531 px @ 300 DPI) UK and Schengen visa preset",
            "420×540 px Canada, Australia, and UAE visa preset",
            "Local in-browser cropping and JPEG KB control with zero uploads",
          ],
        })}
      />
      <JsonLd data={faqJsonLd(FAQS)} />
      <SiteHeader activePath="/photo-resizer/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="UK & Schengen Visa Photo Resizer" path="/uk-schengen-visa-photo-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            UK • Schengen EU • Canada IRCC • Australia • UAE
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            UK, Schengen &amp; Global 35×45 mm Visa Photo Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-set to <strong>413 × 531 px</strong> (35 × 45 mm at 300 DPI) in JPEG.
            Need Canada/Australia/UAE or custom portal pixels? Pick{" "}
            <strong>Canada / Australia / UAE Visa</strong> or adjust Width/Height directly.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-uk-schengen"
          routePath="/uk-schengen-visa-photo-resizer/"
        />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            International Visa Pixel Reference (300 DPI Equivalents)
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-line text-inksoft">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Country / Region</th>
                  <th className="py-2 pr-4 font-semibold">Physical Ratio</th>
                  <th className="py-2 pr-4 font-semibold">Digital Pixels</th>
                  <th className="py-2 font-semibold">Typical Max KB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 text-ink">
                <tr>
                  <td className="py-2 pr-4 font-medium">UK / Schengen / EU / Singapore</td>
                  <td className="py-2 pr-4">35 × 45 mm</td>
                  <td className="py-2 pr-4">413 × 531 px</td>
                  <td className="py-2">≤ 500 KB</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">United States (DS-160 / Passport)</td>
                  <td className="py-2 pr-4">2 × 2 inch (51 × 51 mm)</td>
                  <td className="py-2 pr-4">600 × 600 px</td>
                  <td className="py-2">≤ 240 KB</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Canada / Australia / UAE</td>
                  <td className="py-2 pr-4">35 × 45 mm / 7:9</td>
                  <td className="py-2 pr-4">420 × 540 px</td>
                  <td className="py-2">≤ 240 KB</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <Link href="/us-visa-passport-photo-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              US Visa DS-160 (600×600)
            </Link>
            <Link href="/guides/passport-photo-requirements/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Passport Photo Framing Guide
            </Link>
            <Link href="/photo-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Custom Photo Resizer (Pixels &amp; CM)
            </Link>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">UK &amp; Schengen Visa Photo FAQs</h2>
          <div className="mt-2 divide-y divide-line">
            {FAQS.map((f) => (
              <div key={f.question} className="py-3">
                <h3 className="text-sm font-bold text-ink">{f.question}</h3>
                <p className="mt-1 text-xs leading-relaxed text-inksoft sm:text-sm">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
