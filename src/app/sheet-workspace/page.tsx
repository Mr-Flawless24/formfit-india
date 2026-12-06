import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { SheetWorkspaceApp } from "@/components/sheet/SheetWorkspaceApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "16:9 & 9:16 Multiple Image Resizer in KB — Batch Photo & Signature Studio",
  "Combine and batch resize multiple images (passport photo + signature below) on an editable 16:9 or 9:16 canvas. Bulk image resizer in KB without losing quality.",
  "/sheet-workspace/",
  [
    "bulk image resizer in kb",
    "multiple image compressor in kb",
    "batch resize images in kb",
    "photo and signature resizer in kb",
  ]
);

export default function SheetWorkspacePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit 16:9 Photo & Signature Sheet Workspace",
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
        }}
      />
      <SiteHeader activePath="/sheet-workspace" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            16:9 Multi-Image Studio • Auto Type Detection • JOB AI Controlled
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            16:9 Photo &amp; Signature Combined Workspace
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">
            Add your passport photo and signature (or any document images) onto a complete
            16:9 canvas. FormFit automatically classifies each image type, places the signature
            below the photo, and lets <strong>JOB AI</strong> resize, reposition, or download in real time.
          </p>
        </div>

        <SheetWorkspaceApp />
      </main>
      <SiteFooter />
    </div>
  );
}
