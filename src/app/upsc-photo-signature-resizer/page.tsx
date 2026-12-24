import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { faqJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "UPSC Photo & Signature Resizer",
  "Prepare UPSC OTR passport photo (20–300 KB, min 350x350 / 200x230 px) and signature JPEG in-browser with automatic EXIF fix and zero server uploads.",
  "/upsc-photo-signature-resizer/",
  [
    "upsc photo resizer",
    "upsc otr photo signature resizer",
    "upsc photo 350x350 20kb to 300kb",
    "upsc signature resizer",
    "nda cds photo resizer",
  ]
);

const FAQS = [
  {
    question: "What are the UPSC OTR photo pixel and KB requirements?",
    answer:
      "Recent UPSC OTR notifications require JPEG photographs between 20 KB and 300 KB with square pixel dimensions between 350 × 350 px and 1000 × 1000 px. Always verify your active CSE, NDA, CDS, or CAPF notice.",
  },
  {
    question: "Why does UPSC reject photos below 20 KB?",
    answer:
      "UPSC enforces a strict 20 KB minimum to prevent low-resolution thumbnails. If your output falls below 20 KB, increase the pixel dimensions (such as 500 × 500 px) so the JPEG stays cleanly above 20 KB.",
  },
  {
    question: "How do I resize a UPSC signature to 350 × 150 px in JPEG?",
    answer:
      "Switch Mode to Signature, choose the UPSC Signature preset (or enter 350 × 150 px), enable paper cleanup if photographed with a phone, and verify the KB range before downloading.",
  },
];

export default function UpscResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={webApplicationJsonLd({
          name: "FormFit UPSC OTR Photo & Signature Resizer",
          path: "/upsc-photo-signature-resizer/",
          description:
            "Prepare UPSC OTR passport photo (20–300 KB, min 350x350 / 200x230 px) and signature JPEG in-browser with automatic EXIF fix and zero server uploads.",
          featureList: [
            "UPSC OTR photo and 350×150 px signature presets",
            "Strict 20 KB minimum verification warning",
            "Automatic EXIF orientation fix with zero uploads",
          ],
        })}
      />
      <JsonLd data={faqJsonLd(FAQS)} />
      <SiteHeader activePath="/photo-resizer/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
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
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <Link href="/guides/passport-photo-requirements/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Passport Photo Framing Guide
            </Link>
            <Link href="/ssc-photo-signature-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              SSC Photo &amp; Signature Resizer
            </Link>
            <Link href="/resize-image-to-200kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize Image to 200 KB
            </Link>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">UPSC OTR Photo &amp; Signature FAQs</h2>
          <div className="mt-2 divide-y divide-line">
            {FAQS.map((f) => (
              <div key={f.question} className="py-3">
                <h3 className="text-sm font-bold text-ink">{f.question}</h3>
                <p className="mt-1 text-xs leading-relaxed text-inksoft sm:text-sm">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
