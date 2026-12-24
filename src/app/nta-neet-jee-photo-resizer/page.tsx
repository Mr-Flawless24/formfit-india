import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "NEET & JEE Photo and Signature Resizer",
  "Resize NEET UG, JEE Main, and CUET passport photos (10–200 KB) and signatures (4–30 KB) in JPEG format directly in your browser with live face guide.",
  "/nta-neet-jee-photo-resizer/"
);

const faqs = [
  {
    question: "How do I create both a NEET passport photo and 4×6 postcard photo?",
    answer:
      "Keep the default 200 × 230 px preset (10–200 KB JPEG) for passport size. For the 4×6 inch postcard photo, enter 800 × 1200 px (or 1200 × 1800 px) with Max KB set to 200 and inspect at 100%.",
  },
  {
    question: "What are typical NTA signature specifications?",
    answer:
      "Switch Mode to Signature and choose NTA / NEET / JEE Sig (280 × 120 px, 4–30 KB JPEG on white paper). Always confirm against your current session information bulletin.",
  },
];

export default function NtaResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit NTA NEET & JEE Photo Resizer",
          url: `${SITE_URL}/nta-neet-jee-photo-resizer/`,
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
        <Breadcrumbs label="NEET & JEE Photo and Signature Resizer" path="/nta-neet-jee-photo-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            NTA • NEET UG • JEE Main • CUET • UGC NET
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            NTA NEET &amp; JEE Photo and Signature Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-loaded with the NTA 10–200 KB JPEG photo preset and 80%-face framing oval.
            Switch to <strong>Signature</strong> → <strong>NTA / NEET / JEE Sig</strong> for
            280 × 120 px (4–30 KB) signature export.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-nta"
          routePath="/nta-neet-jee-photo-resizer/"
        />

        <section className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div>
            <h2 className="text-lg font-bold text-ink">
              NTA Passport vs Postcard Photo &amp; Signature Tips
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-inksoft sm:text-sm">
              NTA NEET UG forms often ask for both a passport photo (10–200 KB) and a 4×6 inch
              postcard photo (10–200 KB). For a 4×6 postcard photo, enter <strong>800 × 1200 px</strong>{" "}
              (or <strong>1200 × 1800 px</strong>) in the Width/Height boxes and keep Max KB at{" "}
              <strong>200</strong>—the binary-search encoder will keep maximum sharpness under 200 KB.
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-inksoft sm:text-sm">
              <li>Keep roughly 80% face coverage with both ears visible against a plain white background.</li>
              <li>Verify whether your current NTA bulletin requires candidate name and photo date printed below the portrait.</li>
              <li>Use JPEG format and confirm exact byte size inside 10–200 KB (photo) or 4–30 KB (signature).</li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/resize-image-to-200kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize to 200 KB →
            </Link>
            <Link href="/signature-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Signature Resizer →
            </Link>
            <Link href="/guides/passport-photo-requirements/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Photo Framing Guide →
            </Link>
            <Link href="/exams/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              All Exam Presets →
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
