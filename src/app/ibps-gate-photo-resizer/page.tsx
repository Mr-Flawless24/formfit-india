import { Breadcrumbs } from "@/components/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "IBPS & GATE Photo Resizer",
  "Resize IBPS PO/Clerk/SBI photos (200x230 px, 20–50 KB), GATE/JAM photos (480x640 px, 10–200 KB), and bank/GATE signatures directly in your browser.", "/ibps-gate-photo-resizer/");

export default function IbpsGateResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">

      <SiteHeader activePath="/photo-resizer" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="IBPS & GATE Photo Resizer" path="/ibps-gate-photo-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            IBPS PO / Clerk • SBI • RBI • GATE • JAM
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            IBPS, SBI Banking &amp; GATE Photo / Signature Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-loaded to <strong>IBPS / SBI Banking</strong> (200 × 230 px, 20–50 KB). Switch
            the Preset dropdown to <strong>GATE / JAM</strong> (480 × 640 px) or switch Mode to{" "}
            <strong>Signature</strong> for IBPS (140 × 60 px) or GATE (560 × 160 px).
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-ibps"
          routePath="/ibps-gate-photo-resizer/"
        />
      </main>
      <SiteFooter />
    </div>
  );
}
