import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata(
  "Image Compressor - Set a KB Limit",
  "Compress JPG, JPEG, PNG, or WebP images to an exact KB ceiling in your browser with custom pixel limits, quality search, and zero uploads.",
  "/compress-image/"
);

export default function CompressImagePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit Image Compressor in KB",
          url: `${SITE_URL}/compress-image/`,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          inLanguage: "en-IN",
          isAccessibleForFree: true,
          screenshot: `${SITE_URL}/og-image.png`,
          publisher: { "@id": `${SITE_URL}/#organization` },
          isPartOf: { "@id": `${SITE_URL}/#website` },
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        }}
      />
      <SiteHeader activePath="/compress-image/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="Image Compressor - Set a KB Limit" path="/compress-image/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            Exact KB Compressor • 10 KB to 200 KB • MB to KB Converter
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Image Compressor in KB — Reduce Photo Size with Adjustable Quality
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">
            Compress any JPG, JPEG, PNG, or WebP picture from MB to exact KB (10 KB, 20 KB, 30 KB,
            40 KB, 50 KB, 100 KB, 150 KB, 200 KB, or custom KB) with custom width &amp; height and
            instant 100% pixel inspection.
          </p>
        </div>

        <EditorApp initialMode="compress" routePath="/compress-image" />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Choosing Between JPG / JPEG, WebP, and PNG in KB
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="text-sm font-bold text-ink">JPG / JPEG Compressor in KB</h3>
              <p className="mt-1 text-xs leading-relaxed text-inksoft">
                Best choice to resize JPG to 20 KB, 50 KB, or 100 KB for government exam portals,
                PAN cards, passports, and online job applications without losing facial clarity.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="text-sm font-bold text-ink">WebP Resizer in KB</h3>
              <p className="mt-1 text-xs leading-relaxed text-inksoft">
                Produces 25–35% smaller KB sizes than JPEG at equivalent detail for modern websites
                and fast MB-to-KB optimization.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="text-sm font-bold text-ink">PNG File Size Reducer in KB</h3>
              <p className="mt-1 text-xs leading-relaxed text-inksoft">
                Preserves sharp edges and transparency for signatures while reducing PNG size in KB
                through adaptive palette quantization.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 text-xs">
            <Link href="/image-resizer-in-kb/" className="rounded-lg border border-indigo/30 bg-indigo-soft px-3 py-1.5 font-semibold text-indigo-deep hover:bg-indigo hover:text-white">
              Image Resizer in KB →
            </Link>
            <Link href="/mb-to-kb-image-converter/" className="rounded-lg border border-indigo/30 bg-indigo-soft px-3 py-1.5 font-semibold text-indigo-deep hover:bg-indigo hover:text-white">
              MB to KB Converter →
            </Link>
            <Link href="/jpg-png-webp-resizer-in-kb/" className="rounded-lg border border-indigo/30 bg-indigo-soft px-3 py-1.5 font-semibold text-indigo-deep hover:bg-indigo hover:text-white">
              JPG / PNG / WebP in KB →
            </Link>
            <Link href="/pan-card-passport-photo-resizer-in-kb/" className="rounded-lg border border-indigo/30 bg-indigo-soft px-3 py-1.5 font-semibold text-indigo-deep hover:bg-indigo hover:text-white">
              PAN Card &amp; Govt Forms →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
