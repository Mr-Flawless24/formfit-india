import type { Metadata } from "next";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "US Visa & US Passport Photo Resizer (2×2 Inch, 600×600 px, ≤ 240 KB)",
  description:
    "Crop and resize digital photos to 600×600 px (2×2 inches) under 240 KB JPEG for US DS-160 Visa, DV Lottery, and US Passport renewals. 100% private in-browser.",
  alternates: { canonical: "/us-visa-passport-photo-resizer/" },
};

export default function UsVisaPhotoPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What are the US Visa DS-160 and US Passport digital photo dimensions?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "US Department of State DS-160 and passport digital uploads require a square 1:1 JPEG image between 600 × 600 px and 1200 × 1200 px (representing 2×2 inches) with a file size of 240 KB or less on a plain white or off-white background.",
              },
            },
            {
              "@type": "Question",
              name: "Are my visa or passport photos uploaded to any cloud server?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No. FormFit runs 100% locally in your browser using HTML5 Canvas, so your biometric portrait never leaves your device.",
              },
            },
          ],
        }}
      />
      <SiteHeader activePath="/photo-resizer" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            US DS-160 • B1/B2 • F1 • H1B • DV Lottery • US Passport
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            US Visa &amp; Passport Photo Resizer (2×2 Inch / 600×600 px)
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-set to <strong>600 × 600 px</strong> square JPEG at <strong>≤ 240 KB</strong>{" "}
            with a centered head-alignment oval and automatic EXIF upright fix—ready for
            DS-160 and travel portal checks.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-us-visa"
          routePath="/us-visa-passport-photo-resizer/"
        />

        <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            2×2 Inch (600×600 px) US Photo Guidelines
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3 text-xs leading-relaxed text-inksoft sm:text-sm">
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">Square 1:1 Aspect Ratio</p>
              <p className="mt-1">
                Minimum 600 × 600 px (or enter 1200 × 1200 px for higher DPI) with
                Max KB set to 240 KB in sRGB JPEG format.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">50–69% Head Height</p>
              <p className="mt-1">
                Use Zoom and the Face Guide oval so your head from chin to top of hair
                occupies roughly 50–69% of the frame height.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">No Eyeglasses or Shadows</p>
              <p className="mt-1">
                Take your photo facing soft daylight against an unpatterned white/off-white
                wall with neutral expression and eyes open.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
