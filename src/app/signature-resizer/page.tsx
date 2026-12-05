import type { Metadata } from "next";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Signature Resizer & JPEG White-Background Flatten (140x60, 10-20 KB)",
  description:
    "Resize signatures to 140x60 px or 280x120 px within 10–20 KB, clean grey paper backgrounds, and preview transparent PNG-to-JPEG white flattening in-browser.",
  alternates: { canonical: "/signature-resizer" },
};

export default function SignatureResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "Why did my transparent PNG signature turn black after converting to JPEG?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "JPEG does not support alpha transparency, so naive converters fill transparent areas with black (#000000). FormFit India flattens transparent signatures onto solid white (#FFFFFF) and shows a live JPEG Flatten preview before export.",
              },
            },
            {
              "@type": "Question",
              name: "How do I fit a signature into 140x60 pixels without cutting off letters?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "FormFit India defaults signature presets to Fit + Padding rather than Crop-to-Fill, keeping every stroke inside the box with clean white margins.",
              },
            },
          ],
        }}
      />
      <SiteHeader activePath="/signature-resizer" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Signature Resizer &amp; Background Cleanup
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Uses Fit + Padding by default so signature strokes are never clipped,
            automatically flattens transparent PNGs onto solid white for JPEG uploads,
            and includes a paper-background cleanup filter.
          </p>
        </div>

        <EditorApp initialMode="signature" routePath="/signature-resizer" />

        <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Signature Upload Quick Reference
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="text-sm font-bold text-ink">SSC / IBPS / UPSC Boxes</h3>
              <p className="mt-1 text-xs leading-relaxed text-inksoft">
                SSC and IBPS commonly expect 140 × 60 px (10–20 KB) JPEG on white paper,
                while NTA uses 280 × 120 px (4–30 KB) and UPSC allows up to 350 × 150 px.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="text-sm font-bold text-ink">Dark Ink on White Paper</h3>
              <p className="mt-1 text-xs leading-relaxed text-inksoft">
                Sign with a black or dark-blue gel pen on unruled white paper, then toggle
                &ldquo;Clean paper background &amp; sharpen ink&rdquo; if indoor lighting left
                a grey tint.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
