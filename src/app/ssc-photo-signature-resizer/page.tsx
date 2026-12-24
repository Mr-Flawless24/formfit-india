import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "SSC Photo & Signature Resizer",
  "Resize SSC CGL, CHSL, MTS, GD, and CPO photos (200×230 px, 20–50 KB) and signatures (140×60 px, 10–20 KB) privately in your browser.",
  "/ssc-photo-signature-resizer/"
);

export default function SscResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit SSC Photo & Signature Resizer",
          url: `${SITE_URL}/ssc-photo-signature-resizer/`,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        }}
      />
      <SiteHeader activePath="/photo-resizer/" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="SSC Photo & Signature Resizer" path="/ssc-photo-signature-resizer/" />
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

        <section className="mt-10 grid gap-6 rounded-2xl border border-line bg-surface p-6 shadow-card md:grid-cols-2">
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
