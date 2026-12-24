import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { JsonLd } from "@/components/JsonLd";
import { SheetWorkspaceApp } from "@/components/sheet/SheetWorkspaceApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Photo & Signature Sheet Maker",
  "Arrange a photo and signature on one 16:9 or 9:16 canvas. Move, resize, undo, and export a combined JPEG, PNG, or WebP sheet under your KB limit.",
  "/sheet-workspace/"
);

export default function SheetWorkspacePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit 16:9 Photo & Signature Sheet Workspace",
          url: `${SITE_URL}/sheet-workspace/`,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          inLanguage: "en-IN",
          isAccessibleForFree: true,
          screenshot: `${SITE_URL}/og-image.png`,
          publisher: { "@id": `${SITE_URL}/#organization` },
          isPartOf: { "@id": `${SITE_URL}/#website` },
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          description:
            "In-browser multi-image sheet composer for combining passport photos, signatures, and documents on 16:9 or 9:16 canvases with exact KB export.",
        }}
      />
      <SiteHeader activePath="/sheet-workspace/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="Photo & Signature Sheet Maker" path="/sheet-workspace/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            16:9 &amp; 9:16 Multi-Image Studio • Auto Type Detection • Undo Support
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            16:9 Photo &amp; Signature Combined Workspace
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">
            Add your passport photo and signature (or any document images) onto a horizontal 16:9
            or vertical 9:16 canvas. FormFit automatically classifies each image type, arranges
            signature below photo, supports Undo, and exports within your chosen KB ceiling.
          </p>
        </div>

        <SheetWorkspaceApp />

        <section className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div>
            <h2 className="text-lg font-bold text-ink">
              When to Use the Multi-Image Sheet Workspace
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs leading-relaxed text-inksoft sm:text-sm">
              <div className="rounded-xl bg-canvas p-4">
                <p className="font-bold text-ink">Photo + Signature Combined</p>
                <p className="mt-1">
                  Some state boards, private applications, and identity forms ask for one image
                  containing both your passport portrait and signature stacked below it.
                </p>
              </div>
              <div className="rounded-xl bg-canvas p-4">
                <p className="font-bold text-ink">16:9 Landscape &amp; 9:16 Portrait</p>
                <p className="mt-1">
                  Switch between horizontal 1280×720 / 1920×1080 and vertical 720×1280 canvases,
                  resize layers independently, and revert mistakes with Undo.
                </p>
              </div>
              <div className="rounded-xl bg-canvas p-4">
                <p className="font-bold text-ink">Exact KB Verification</p>
                <p className="mt-1">
                  Export as JPEG, PNG, or WebP with a Max KB limit and confirm dimensions before
                  uploading to your portal.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/photo-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Single Photo Resizer →
            </Link>
            <Link href="/signature-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Signature Cleanup Tool →
            </Link>
            <Link href="/bulk-image-resizer-in-kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Bulk Separate-File Compressor →
            </Link>
            <Link href="/exams/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              All Exam Presets →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
