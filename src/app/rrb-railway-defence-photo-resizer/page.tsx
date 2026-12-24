import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Railway & Defence Photo Resizer",
  "Resize Railway RRB NTPC, ALP, Group D, RPF, Army Agniveer, AFCAT, and CDS photos (20–50 KB / 30–70 KB) and signatures offline in your browser.",
  "/rrb-railway-defence-photo-resizer/"
);

const faqs = [
  {
    question: "How do I switch between 20–50 KB and 30–70 KB for RRB CEN notices?",
    answer:
      "Update Min KB to 30 and Max KB to 70 in the settings card while keeping 200 × 230 px (3.5 × 4.5 cm) JPEG. FormFit automatically searches the highest visual quality inside your exact byte range.",
  },
  {
    question: "Can I resize both my railway photo and running-hand signature privately?",
    answer:
      "Yes. All cropping, EXIF upright rotation, and KB compression execute locally in your browser with zero uploads and no watermarks.",
  },
];

export default function RrbDefenceResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit Railway RRB & Defence Photo Resizer",
          url: `${SITE_URL}/rrb-railway-defence-photo-resizer/`,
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
      <SiteHeader activePath="/exams/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="Railway & Defence Photo Resizer" path="/rrb-railway-defence-photo-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            RRB NTPC • ALP • Group D • RPF • Agniveer • AFCAT
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Railway RRB &amp; Defence Exam Photo and Signature Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-set for Railway Recruitment Board (RRB) and Defence uploads (200 × 230 px,
            20–50 KB JPEG). Customize Min/Max KB (e.g., 30–70 KB) or switch to <strong>Signature</strong>{" "}
            for running-hand signature boxes.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-rrb"
          routePath="/rrb-railway-defence-photo-resizer/"
        />

        <section className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div>
            <h2 className="text-lg font-bold text-ink">
              RRB &amp; Defence Portal Checklist (Verify Active CEN / Notification)
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs leading-relaxed text-inksoft sm:text-sm">
              <div className="rounded-xl bg-canvas p-4">
                <p className="font-bold text-ink">3.5 × 4.5 cm Portrait</p>
                <p className="mt-1">
                  Most RRB NTPC, ALP, Technician, and Group D forms expect a clear plain-background
                  JPEG photo (200 × 230 px, 20–50 KB or 30–70 KB depending on the CEN).
                </p>
              </div>
              <div className="rounded-xl bg-canvas p-4">
                <p className="font-bold text-ink">Running-Hand Signature</p>
                <p className="mt-1">
                  Sign in black or dark-blue ink on unruled white paper (avoid block capital letters).
                  Switch Mode to <strong>Signature</strong> for 140 × 60 px (10–40 KB) JPEG.
                </p>
              </div>
              <div className="rounded-xl bg-canvas p-4">
                <p className="font-bold text-ink">No Caps or Tinted Glasses</p>
                <p className="mt-1">
                  Keep both ears visible under even lighting and verify readability at 100% Pixel
                  Inspect before saving.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/ssc-photo-signature-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              SSC Photo &amp; Signature →
            </Link>
            <Link href="/upsc-photo-signature-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              UPSC / NDA / CDS →
            </Link>
            <Link href="/signature-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Signature Cleanup Tool →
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
