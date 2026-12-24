import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Board Exam & CET Photo Resizer",
  "Resize Class 10 (SSC), Class 12 (HSC), MHT-CET, and state scholarship photos (10–100 KB) and signatures locally in your browser with zero uploads.",
  "/hsc-ssc-board-exam-photo-resizer/"
);

export default function HscBoardResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit HSC & SSC Board Exam Photo Resizer",
          url: `${SITE_URL}/hsc-ssc-board-exam-photo-resizer/`,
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
        <Breadcrumbs label="Board Exam & CET Photo Resizer" path="/hsc-ssc-board-exam-photo-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            HSC (12th) • SSC (10th) • MHT-CET • State Scholarships
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            HSC &amp; SSC Board Exam Photo and Signature Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-loaded for Class 10 (SSC) / Class 12 (HSC) board forms, MHT-CET, and state
            scholarship uploads (10–100 KB JPEG). Adjust Width, Height, or Min/Max KB in one click.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-hsc-board"
          routePath="/hsc-ssc-board-exam-photo-resizer/"
        />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Board &amp; State CET Photo Tips
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 text-xs leading-relaxed text-inksoft sm:text-sm">
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">School Uniform / Plain Light Wall</p>
              <p className="mt-1">
                Use a recent front-facing photo taken in bright indoor light against a white
                or cream wall, with no shadows across the face.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">Hall Ticket &amp; Marksheet Clarity</p>
              <p className="mt-1">
                Check the final output at 100% pixels using <strong>100% Pixel Inspect</strong>{" "}
                so your face and signature print cleanly on the admit card.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <Link href="/resize-image-to-50kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize to 50 KB →
            </Link>
            <Link href="/resize-image-to-100kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize to 100 KB →
            </Link>
            <Link href="/signature-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Signature Resizer →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
