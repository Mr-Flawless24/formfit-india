import type { Metadata } from "next";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "IBPS, SBI Banking & GATE Photo/Signature Resizer",
  description:
    "Resize IBPS PO/Clerk/SBI photos (200x230 px, 20–50 KB), GATE/JAM photos (480x640 px, 10–200 KB), and bank/GATE signatures directly in your browser.",
  alternates: { canonical: "/ibps-gate-photo-resizer/" },
};

export default function IbpsGateResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What are the IBPS PO / SBI Clerk photo and signature dimensions?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "IBPS and SBI notifications specify 200 × 230 px (20–50 KB) JPEG for the photograph and 140 × 60 px (10–20 KB) JPEG for the signature on white paper with black ink.",
              },
            },
            {
              "@type": "Question",
              name: "What are the GATE / JAM photo and signature pixel requirements?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "GATE portals typically require a 3:4 portrait photograph (e.g. 480 × 640 px, 10–200 KB JPEG) and a wide 7:2 signature image (560 × 160 px, 5–200 KB JPEG).",
              },
            },
          ],
        }}
      />
      <SiteHeader activePath="/photo-resizer" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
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
      </main>
      <SiteFooter />
    </div>
  );
}
