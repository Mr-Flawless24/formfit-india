import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata(
  "JPG, PNG & WebP Image Compressor",
  "Compare JPEG, PNG, and WebP output. Adjust file size and dimensions, check transparency, and choose the format accepted by your application portal.",
  "/jpg-png-webp-resizer-in-kb/",
  [
    "jpg resizer in kb",
    "jpeg compressor in kb",
    "png resizer in kb",
    "resize jpg to 50kb",
    "resize jpeg to 100kb",
    "compress png in kb",
    "webp resizer in kb",
    "jpg size reducer in kb",
    "jpeg photo resizer in kb",
    "png file size reducer in kb",
  ]
);

export default function FormatResizerInKbPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit JPG, JPEG, PNG & WebP Resizer in KB",
          url: `${SITE_URL}/jpg-png-webp-resizer-in-kb/`,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          inLanguage: "en-IN",
          isAccessibleForFree: true,
          screenshot: `${SITE_URL}/og-image.png`,
          publisher: { "@id": `${SITE_URL}/#organization` },
          isPartOf: { "@id": `${SITE_URL}/#website` },
        }}
      />
      <SiteHeader activePath="/compress-image/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="JPG, PNG & WebP Image Compressor" path="/jpg-png-webp-resizer-in-kb/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            JPG Size Reducer • JPEG Compressor • PNG Quantizer • WebP Converter in KB
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            JPG, JPEG, PNG &amp; WebP Resizer in KB — Compress Any Format Cleanly
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">
            Need a dedicated <strong>JPG resizer in KB</strong> (e.g. resize JPG to 50 KB or resize
            JPEG to 100 KB), <strong>PNG file size reducer in KB</strong>, or{" "}
            <strong>WebP resizer in KB</strong>? Pick your output format, set Max KB, and export
            verified files in seconds.
          </p>
        </div>

        <EditorApp
          initialMode="compress"
          initialPresetId="compress-under-50kb"
          routePath="/jpg-png-webp-resizer-in-kb/"
        />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">Format Guide for KB Targets</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs">
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="font-bold text-ink">JPG / JPEG Photo Resizer in KB</h3>
              <p className="mt-1 text-inksoft">
                Converts PNG, WebP, or camera HEIC/JPG to standard JPEG headers under 20 KB, 50 KB,
                or 100 KB for government &amp; university portals.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="font-bold text-ink">PNG Resizer in KB</h3>
              <p className="mt-1 text-inksoft">
                Uses adaptive palette reduction to compress PNG signatures, logos, and screenshots to
                exact KB ceilings while keeping alpha transparency.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="font-bold text-ink">WebP Compressor in KB</h3>
              <p className="mt-1 text-inksoft">
                Achieves sharp portraits and clean graphics at 25–35% lower KB weight than JPEG.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <Link href="/image-resizer-in-kb/" className="rounded-lg border border-indigo/30 bg-indigo-soft px-3 py-1.5 font-semibold text-indigo-deep">
              Image Resizer in KB →
            </Link>
            <Link href="/mb-to-kb-image-converter/" className="rounded-lg border border-indigo/30 bg-indigo-soft px-3 py-1.5 font-semibold text-indigo-deep">
              MB to KB Converter →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
