import { pageMetadata } from "@/lib/seo";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata("Compress Image Under 20 KB, 50 KB, 100 KB or 200 KB Online", "Free in-browser image compressor to shrink JPEG, WebP, and PNG images under 20 KB, 50 KB, 100 KB, or 200 KB with binary-search quality and 100% pixel inspect.", "/compress-image-under-20kb-50kb/");

export default function CompressUnderKbPage() {
  return (
    <div className="flex min-h-screen flex-col">

      <SiteHeader activePath="/compress-image" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            20 KB • 50 KB • 100 KB • 200 KB • Custom KB
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Compress Image Under 20 KB, 50 KB, or 100 KB — Privately
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-set to <strong>Under 20 KB</strong> (or choose 50 KB / 100 KB / 200 KB /
            WebP in the Preset menu). Verify sharpness with <strong>100% Pixel Inspect</strong>{" "}
            before downloading—zero server uploads.
          </p>
        </div>

        <EditorApp
          initialMode="compress"
          initialPresetId="compress-under-20kb"
          routePath="/compress-image-under-20kb-50kb/"
        />
      </main>
      <SiteFooter />
    </div>
  );
}
