import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata(
  "MB to KB Image Converter",
  "Turn large camera photos into smaller files for upload. Set a KB limit, adjust the dimensions, and compare quality before downloading locally.",
  "/mb-to-kb-image-converter/",
  [
    "mb to kb image converter",
    "convert mb to kb image",
    "resize image from mb to kb",
    "photo mb to kb converter online",
    "image size converter mb to kb",
    "reduce photo size from mb to kb",
    "compress jpg from mb to kb",
    "picture converter mb to kb",
    "change photo mb to kb",
    "free mb to kb photo resizer",
  ]
);

export default function MbToKbConverterPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit MB to KB Image Converter",
          url: `${SITE_URL}/mb-to-kb-image-converter/`,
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
        <Breadcrumbs label="MB to KB Image Converter" path="/mb-to-kb-image-converter/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            Free MB to KB Photo &amp; Picture Converter Online
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            MB to KB Image Converter — Shrink Large Photos Cleanly Online Free
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">
            Convert smartphone photos and DSLR pictures from megabytes (MB) directly into your
            exact kilobyte limit (20 KB, 50 KB, 100 KB, or 200 KB). Automatically normalizes EXIF
            orientation and compresses JPG/JPEG, PNG, or WebP right inside your browser.
          </p>
        </div>

        <EditorApp
          initialMode="compress"
          initialPresetId="compress-under-100kb"
          routePath="/mb-to-kb-image-converter/"
        />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            How to Convert a Photo from MB to KB Without Blur
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-inksoft">
            <li>Choose any 1 MB–20 MB JPG, PNG, or WebP picture from your phone or computer.</li>
            <li>Click a quick Max KB target (20 KB, 50 KB, 100 KB, or 200 KB) or enter custom pixels.</li>
            <li>Use <strong>100% Pixel Inspect</strong> to check legibility before downloading.</li>
          </ol>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <Link href="/image-resizer-in-kb/" className="rounded-lg border border-indigo/30 bg-indigo-soft px-3 py-1.5 font-semibold text-indigo-deep">
              Image Resizer in KB →
            </Link>
            <Link href="/jpg-png-webp-resizer-in-kb/" className="rounded-lg border border-indigo/30 bg-indigo-soft px-3 py-1.5 font-semibold text-indigo-deep">
              JPG / PNG / WebP in KB →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
