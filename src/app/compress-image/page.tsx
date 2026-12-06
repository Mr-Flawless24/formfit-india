import { pageMetadata } from "@/lib/seo";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata("Compress Image to Exact KB (Under 50 KB / 100 KB / Custom)", "Compress JPEG, WebP, or PNG images to an exact KB target in-browser using binary-search quality optimization and honest pixel feasibility verification.", "/compress-image");

export default function CompressImagePage() {
  return (
    <div className="flex min-h-screen flex-col">

      <SiteHeader activePath="/compress-image" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Compress Image to Exact KB
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Preserves your original aspect ratio inside a max edge limit while
            binary-searching JPEG/WebP quality (or optimizing PNG palette depth) to hit
            your KB ceiling without guesswork.
          </p>
        </div>

        <EditorApp initialMode="compress" routePath="/compress-image" />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Choosing Between JPEG, WebP, and PNG
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="text-sm font-bold text-ink">JPEG (Recommended for Forms)</h3>
              <p className="mt-1 text-xs leading-relaxed text-inksoft">
                Accepted by nearly all Indian government and exam portals; reaches 20–100 KB
                cleanly for portraits and scanned documents.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="text-sm font-bold text-ink">WebP (Smallest Size)</h3>
              <p className="mt-1 text-xs leading-relaxed text-inksoft">
                Often 25–35% smaller than JPEG at matching visual sharpness for modern web
                portals that accept `.webp`.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <h3 className="text-sm font-bold text-ink">PNG (Lossless / Alpha)</h3>
              <p className="mt-1 text-xs leading-relaxed text-inksoft">
                Best for transparent signatures and sharp line art. Uses automatic color
                quantization when a Max KB ceiling is specified.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
