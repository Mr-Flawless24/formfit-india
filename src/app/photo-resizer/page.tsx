import type { Metadata } from "next";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://formfitindia.in";

export const metadata: Metadata = {
  title: "Passport & Exam Photo Resizer (200x230, 20-50 KB)",
  description:
    "Crop and resize photos to 200x230 px, 480x640 px, or custom dimensions within 20–50 KB for SSC, UPSC, NTA NEET/JEE, IBPS, GATE, and Passport Seva. 100% offline.",
  alternates: { canonical: "/photo-resizer" },
};

export default function PhotoResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "How do I resize a photo to 200x230 pixels and 20-50 KB for SSC or UPSC?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Select the SSC / UPSC Passport preset in FormFit India, load your image, frame your face inside the oval guide, and click Download JPEG. The binary-search encoder automatically tunes quality so the output stays between 20 KB and 50 KB.",
              },
            },
            {
              "@type": "Question",
              name: "Are my personal photos uploaded to a server?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No. All decoding, EXIF orientation fixes, cropping, and JPEG compression run locally in your browser memory.",
              },
            },
          ],
        }}
      />
      <SiteHeader activePath="/photo-resizer" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Passport &amp; Exam Photo Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Crop-to-fill with live face centering guide, automatic EXIF orientation
            fix, and binary-search JPEG/WebP quality tuning to land inside exact KB limits.
          </p>
        </div>

        <EditorApp initialMode="photo" routePath="/photo-resizer" />

        <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Common Indian Exam Photo Defaults (Verify Official Notification)
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-stone-200 text-inksoft">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Portal / Exam</th>
                  <th className="py-2 pr-4 font-semibold">Typical Pixels</th>
                  <th className="py-2 pr-4 font-semibold">Target KB</th>
                  <th className="py-2 font-semibold">Format</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-ink">
                <tr>
                  <td className="py-2 pr-4 font-medium">SSC / IBPS / Banking</td>
                  <td className="py-2 pr-4">200 × 230 px</td>
                  <td className="py-2 pr-4">20 – 50 KB</td>
                  <td className="py-2">JPEG</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">NTA (NEET / JEE / CUET)</td>
                  <td className="py-2 pr-4">200 × 230 px</td>
                  <td className="py-2 pr-4">10 – 200 KB</td>
                  <td className="py-2">JPEG</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">GATE / JAM</td>
                  <td className="py-2 pr-4">480 × 640 px</td>
                  <td className="py-2 pr-4">10 – 200 KB</td>
                  <td className="py-2">JPEG</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Passport / PAN Square</td>
                  <td className="py-2 pr-4">300 × 300 px</td>
                  <td className="py-2 pr-4">20 – 50 KB</td>
                  <td className="py-2">JPEG</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-inksoft">
            Canonical URL: <span className="font-mono">{SITE_URL}/photo-resizer</span>
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
