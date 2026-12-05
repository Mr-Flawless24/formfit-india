import type { Metadata } from "next";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "HSC & SSC Board Exam Photo & Signature Resizer (10th, 12th, MHT-CET)",
  description:
    "Resize HSC (Class 12), SSC (Class 10), MHT-CET, scholarship, and state board exam photos and signatures to exact pixels and 10–100 KB JPEG offline in your browser.",
  alternates: { canonical: "/hsc-ssc-board-exam-photo-resizer/" },
};

export default function HscBoardResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What photo and signature size is needed for HSC / 12th and SSC / 10th board or CET forms?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Most Indian state board, scholarship, and CET portals (such as MSBSHSE HSC/SSC, MHT-CET, GSEB, and state education portals) accept 200 × 230 px or 150 × 200 px JPEG photos between 10 KB and 100 KB and signatures around 140 × 60 px under 50 KB.",
              },
            },
            {
              "@type": "Question",
              name: "Does this also work for Staff Selection Commission (SSC CGL / CHSL) exams?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes. If you are applying for Staff Selection Commission SSC CGL, CHSL, MTS, or GD, use the SSC / UPSC Passport preset (200 × 230 px, 20–50 KB) or open our dedicated SSC CGL/CHSL page.",
              },
            },
          ],
        }}
      />
      <SiteHeader activePath="/exams" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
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

        <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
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
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
