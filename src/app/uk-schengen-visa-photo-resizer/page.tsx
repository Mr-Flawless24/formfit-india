import type { Metadata } from "next";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "UK, Schengen, Canada & Australia Visa Photo Resizer (35×45 mm)",
  description:
    "Resize passport and visa photos to 35×45 mm (413×531 px at 300 DPI) or 420×540 px JPEG for UK, Schengen Europe, Canada IRCC, Australia, and UAE visas. Zero uploads.",
  alternates: { canonical: "/uk-schengen-visa-photo-resizer/" },
};

export default function UkSchengenVisaPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What is 35×45 mm in pixels for UK and Schengen visa photos?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "At standard 300 DPI print/digital quality, 35 × 45 mm equals 413 × 531 pixels (7:9 portrait ratio). Always confirm exact minimum pixel or KB requirements on your destination embassy or VFS portal.",
              },
            },
            {
              "@type": "Question",
              name: "Does this support Canada, Australia, and UAE visa photo sizes?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes. Select the Canada / Australia / UAE Visa preset (420 × 540 px, ≤ 240 KB) or enter custom pixel dimensions in the right-hand settings panel.",
              },
            },
          ],
        }}
      />
      <SiteHeader activePath="/photo-resizer" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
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

        <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            International Visa Pixel Reference (300 DPI Equivalents)
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-stone-200 text-inksoft">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Country / Region</th>
                  <th className="py-2 pr-4 font-semibold">Physical Ratio</th>
                  <th className="py-2 pr-4 font-semibold">Digital Pixels</th>
                  <th className="py-2 font-semibold">Typical Max KB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-ink">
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
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
