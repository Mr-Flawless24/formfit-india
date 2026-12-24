import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata(
  "PAN Card & Passport Photo Resizer",
  "Crop a photo for your PAN card or passport application. Enter the current portal requirements, check framing and file size, then download locally.",
  "/pan-card-passport-photo-resizer-in-kb/",
  [
    "pan card photo resizer in kb",
    "passport photo resizer in kb",
    "signature resizer in kb",
    "resize signature to 20kb",
    "resize photo for government exam in kb",
    "ssc photo resizer in kb",
    "upsc photo resizer in kb",
    "visa photo size reducer in kb",
    "online form photo resizer in kb",
    "resize photo for job application in kb",
  ]
);

export default function PanPassportPhotoInKbPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit PAN Card, Passport & Exam Photo Resizer in KB",
          url: `${SITE_URL}/pan-card-passport-photo-resizer-in-kb/`,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          inLanguage: "en-IN",
          isAccessibleForFree: true,
          screenshot: `${SITE_URL}/og-image.png`,
          publisher: { "@id": `${SITE_URL}/#organization` },
          isPartOf: { "@id": `${SITE_URL}/#website` },
        }}
      />
      <SiteHeader activePath="/photo-resizer/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="PAN Card & Passport Photo Resizer" path="/pan-card-passport-photo-resizer-in-kb/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            PAN Card (213×213 px) • Passport • Signature to 20 KB • Govt &amp; Job Forms
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            PAN Card, Passport &amp; Government Exam Photo Resizer in KB
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">
            Pre-loaded with <strong>PAN Card Photo (213 × 213 px / 3.5 × 2.5 cm, ≤ 50 KB JPEG)</strong>.
            Easily switch to <strong>SSC CGL / UPSC photo in KB (20–50 KB)</strong>,{" "}
            <strong>signature resizer to 20 KB</strong>, <strong>passport</strong>,{" "}
            <strong>visa photo size reducer</strong>, or <strong>online job application forms</strong>.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-pan-card"
          routePath="/pan-card-passport-photo-resizer-in-kb/"
        />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Exact Dimensions (Pixels &amp; CM) and KB Specs for Indian Forms
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <Link href="/photo-resizer/" className="rounded-xl border border-line bg-canvas p-3.5 hover:border-indigo">
              <p className="font-bold text-ink">PAN Card &amp; Passport Photo</p>
              <p className="mt-1 text-inksoft">213×213 px (3.5×2.5 cm), ≤ 50 KB JPEG or 300×300 px square</p>
            </Link>
            <Link href="/ssc-photo-signature-resizer/" className="rounded-xl border border-line bg-canvas p-3.5 hover:border-indigo">
              <p className="font-bold text-ink">SSC Photo &amp; Signature</p>
              <p className="mt-1 text-inksoft">Photo: 20–50 KB • Signature: 10–20 KB JPEG</p>
            </Link>
            <Link href="/upsc-photo-signature-resizer/" className="rounded-xl border border-line bg-canvas p-3.5 hover:border-indigo">
              <p className="font-bold text-ink">UPSC OTR in KB</p>
              <p className="mt-1 text-inksoft">Photo &amp; Sign: 350×350 to 1000 px, 20–300 KB</p>
            </Link>
            <Link href="/signature-resizer/" className="rounded-xl border border-line bg-canvas p-3.5 hover:border-indigo">
              <p className="font-bold text-ink">Signature to 20 KB</p>
              <p className="mt-1 text-inksoft">140×60 px white background JPEG with ink cleanup</p>
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
