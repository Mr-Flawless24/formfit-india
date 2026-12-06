import { Breadcrumbs } from "@/components/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Railway & Defence Photo Resizer",
  "Resize Railway RRB NTPC, ALP, Group D, RPF, Army Agniveer, AFCAT, and CDS photos (20–50 KB / 30–70 KB) and signatures offline in your browser.", "/rrb-railway-defence-photo-resizer/");

export default function RrbDefenceResizerPage() {
  return (
    <div className="flex min-h-screen flex-col">

      <SiteHeader activePath="/exams" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="Railway & Defence Photo Resizer" path="/rrb-railway-defence-photo-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            RRB NTPC • ALP • Group D • RPF • Agniveer • AFCAT
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Railway RRB &amp; Defence Exam Photo and Signature Resizer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-set for Railway Recruitment Board (RRB) and Defence uploads (200 × 230 px,
            20–50 KB JPEG). Customize Min/Max KB (e.g., 30–70 KB) or switch to <strong>Signature</strong>{" "}
            for running-hand signature boxes.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-rrb"
          routePath="/rrb-railway-defence-photo-resizer/"
        />
      </main>
      <SiteFooter />
    </div>
  );
}
