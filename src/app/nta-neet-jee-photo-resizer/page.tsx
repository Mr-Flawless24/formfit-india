import { Breadcrumbs } from "@/components/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "NEET & JEE Photo and Signature Resizer",
  "Resize NEET UG, JEE Main, and CUET passport photos (10–200 KB) and signatures (4–30 KB) in JPEG format directly in your browser with live face guide.", "/nta-neet-jee-photo-resizer/");

export default function NtaResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">

      <SiteHeader activePath="/photo-resizer" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="NEET & JEE Photo and Signature Resizer" path="/nta-neet-jee-photo-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            NTA • NEET UG • JEE Main • CUET • UGC NET
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            NTA NEET &amp; JEE Photo and Signature Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-loaded with the NTA 10–200 KB JPEG photo preset and 80%-face framing oval.
            Switch to <strong>Signature</strong> → <strong>NTA / NEET / JEE Sig</strong> for
            280 × 120 px (4–30 KB) signature export.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-nta"
          routePath="/nta-neet-jee-photo-resizer/"
        />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            NTA Passport vs Postcard Photo Tips
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-inksoft sm:text-sm">
            NTA NEET UG forms often ask for both a passport photo (10–200 KB) and a 4×6 inch
            postcard photo (10–200 KB). For a 4×6 postcard photo, enter <strong>800 × 1200 px</strong>{" "}
            (or <strong>1200 × 1800 px</strong>) in the Width/Height boxes and keep Max KB at{" "}
            <strong>200</strong>—the binary-search encoder will keep maximum sharpness under 200 KB.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
