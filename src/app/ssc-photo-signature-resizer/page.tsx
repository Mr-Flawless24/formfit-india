import type { Metadata } from "next";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "SSC Photo & Signature Resizer (200x230 px, 20-50 KB & 140x60 px)",
  description:
    "Free SSC CGL, CHSL, MTS, and GD photo & signature converter. Resize photo to 200x230 px (20–50 KB) and signature to 140x60 px (10–20 KB) JPEG in-browser with zero uploads.",
  alternates: { canonical: "/ssc-photo-signature-resizer/" },
};

export default function SscResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What are the SSC CGL / CHSL photo and signature size rules?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "SSC notices typically require a JPEG passport photograph between 20 KB and 50 KB (approx. 3.5 cm × 4.5 cm or 200 × 230 px) and a black/blue-ink signature on white paper between 10 KB and 20 KB (4.0 cm × 2.0 cm or 140 × 60 px). Always verify your active SSC notice.",
              },
            },
            {
              "@type": "Question",
              name: "Why did SSC reject my photo even though the file was 35 KB?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Common rejections come from sideways EXIF rotation from phone cameras, blurred/low-contrast faces, hats or dark glasses, or stretching a wide selfie without Crop-to-Fill.",
              },
            },
          ],
        }}
      />
      <SiteHeader activePath="/photo-resizer" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            SSC CGL • CHSL • MTS • GD • CPO
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            SSC Photo &amp; Signature Resizer (20–50 KB / 10–20 KB)
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-configured to 200 × 230 px (20–50 KB JPEG) for SSC photographs. Switch the
            Mode tab to <strong>Signature</strong> for the 140 × 60 px (10–20 KB) SSC signature box.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-upsc-ssc"
          routePath="/ssc-photo-signature-resizer/"
        />

        <section className="mt-10 grid gap-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-card md:grid-cols-2">
          <div>
            <h2 className="text-lg font-bold text-ink">SSC Photo Checklist</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-inksoft sm:text-sm">
              <li>JPEG format, <strong>20 KB to 50 KB</strong> (3.5 cm × 4.5 cm / 200 × 230 px).</li>
              <li>Plain light background, both ears visible, looking straight at the camera.</li>
              <li>No caps, tinted glasses, or heavy filters; check clarity using <strong>100% Pixel Inspect</strong>.</li>
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-bold text-ink">SSC Signature Checklist</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-inksoft sm:text-sm">
              <li>JPEG format, <strong>10 KB to 20 KB</strong> (4.0 cm × 2.0 cm / 140 × 60 px).</li>
              <li>Sign on unruled white paper; enable <strong>Clean paper background &amp; sharpen ink</strong> if phone lighting turned paper grey.</li>
              <li>
                Need more help? Read the{" "}
                <Link href="/guides/signature-scan-guide/" className="font-semibold text-indigo underline">
                  Signature Scan Guide
                </Link>.
              </li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
