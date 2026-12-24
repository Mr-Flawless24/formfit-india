import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "UPSC Photo & Signature Resizer",
  "Prepare UPSC OTR passport photo (20–300 KB, min 350x350 / 200x230 px) and signature JPEG in-browser with automatic EXIF fix and zero server uploads.",
  "/upsc-photo-signature-resizer/"
);

export default function UpscResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit UPSC OTR Photo & Signature Resizer",
          url: `${SITE_URL}/upsc-photo-signature-resizer/`,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        }}
      />
      <SiteHeader activePath="/photo-resizer/" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="UPSC Photo & Signature Resizer" path="/upsc-photo-signature-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            UPSC OTR • CSE • NDA • CDS • CAPF
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            UPSC OTR Photo &amp; Signature Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Crop, rotate, and verify JPEG headers and KB thresholds for UPSC One Time
            Registration (OTR) completely offline. Switch to <strong>Signature</strong> mode
            and pick <strong>UPSC Signature</strong> for 350 × 150 px output.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-upsc-ssc"
          routePath="/upsc-photo-signature-resizer/"
        />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            UPSC OTR Upload Rules to Double-Check
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3 text-xs leading-relaxed text-inksoft sm:text-sm">
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">Strict 20 KB Minimum</p>
              <p className="mt-1">
                UPSC portals reject files below 20 KB. FormFit verifies the exact output byte
                count and warns you if an image lacks enough pixel detail to hit 20 KB.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">Square or 3.5×4.5 Ratio</p>
              <p className="mt-1">
                Recent UPSC OTR notices accept 350 × 350 px to 1000 × 1000 px square photos;
                switch preset to <strong>Passport / PAN Square</strong> or set custom pixels.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">Zero Server Exposure</p>
              <p className="mt-1">
                Your photo, signature, and Aadhaar/ID scans stay strictly in local browser
                memory—ideal when preparing documents on a personal laptop or phone.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
