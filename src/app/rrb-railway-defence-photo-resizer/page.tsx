import type { Metadata } from "next";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "RRB Railway & Defence Photo/Signature Resizer (NTPC, Group D, Agniveer)",
  description:
    "Resize Railway RRB NTPC, ALP, Group D, RPF, Army Agniveer, AFCAT, and CDS photos (20–50 KB / 30–70 KB) and signatures offline in your browser.",
  alternates: { canonical: "/rrb-railway-defence-photo-resizer/" },
};

export default function RrbDefenceResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What photo and signature size is required for RRB NTPC, ALP, and Group D?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Railway Recruitment Board (RRB) notifications generally ask for a colour JPEG passport photo (35 × 45 mm / 200 × 230 px or 320 × 240 px, typically 20–50 KB or 30–70 KB) on a plain white background and a running-hand signature (140 × 60 px, 10–40 KB).",
              },
            },
            {
              "@type": "Question",
              name: "Can I adjust KB limits for 30–70 KB RRB notices?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes. Set Min KB to 30 and Max KB to 70 in the right-hand settings panel and FormFit will binary-search JPEG quality inside that exact window.",
              },
            },
          ],
        }}
      />
      <SiteHeader activePath="/exams" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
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
      </main>
      <SiteFooter />
    </div>
  );
}
