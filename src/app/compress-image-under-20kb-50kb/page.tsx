import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata(
  "Compress Images Under 20 KB or 50 KB",
  "Use compress images under 20 kb or 50 kb with custom dimensions and file-size limits. Preview your image before downloading. Check your application rules.",
  "/compress-image-under-20kb-50kb/",
  [
    "resize image to 20kb",
    "resize image to 50kb",
    "resize image to 100kb",
    "resize image to 200kb",
    "compress image to 10kb",
    "compress image to 30kb",
    "compress image to 40kb",
    "compress image to 150kb",
    "photo resizer 20kb to 50kb",
    "resize image below 100kb",
  ]
);

export default function CompressUnderKbPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit Exact KB Size Compressor (10 KB to 200 KB)",
          url: `${SITE_URL}/compress-image-under-20kb-50kb/`,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
        }}
      />
      <SiteHeader activePath="/compress-image" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="Compress Images Under 20 KB or 50 KB" path="/compress-image-under-20kb-50kb/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            10 KB • 20 KB • 30 KB • 40 KB • 50 KB • 100 KB • 150 KB • 200 KB
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Resize &amp; Reduce Photo Size Under 20 KB, 50 KB, 100 KB, or 200 KB
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">
            Pre-configured to <strong>Under 20 KB</strong>, with instant 1-click Quick Max pills
            for <strong>10 KB, 20 KB, 30 KB, 40 KB, 50 KB, 100 KB, 150 KB, and 200 KB</strong>.
            Check sharpness with <strong>100% Pixel Inspect</strong> before downloading.
          </p>
        </div>

        <EditorApp
          initialMode="compress"
          initialPresetId="compress-under-20kb"
          routePath="/compress-image-under-20kb-50kb/"
        />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Quick Links by Exact KB Size &amp; Use Case
          </h2>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <Link href="/compress-image-under-20kb-50kb/?mode=compress&preset=compress-under-10kb" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Compress Image to 10 KB
            </Link>
            <Link href="/compress-image-under-20kb-50kb/?mode=compress&preset=compress-under-20kb" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Reduce Photo Size to 20 KB
            </Link>
            <Link href="/compress-image-under-20kb-50kb/?mode=compress&preset=compress-under-30kb" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Compress Image to 30 KB
            </Link>
            <Link href="/compress-image-under-20kb-50kb/?mode=compress&preset=compress-under-40kb" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Compress Image to 40 KB
            </Link>
            <Link href="/compress-image-under-20kb-50kb/?mode=compress&preset=compress-under-50kb" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Reduce Image Under 50 KB
            </Link>
            <Link href="/compress-image-under-20kb-50kb/?mode=compress&preset=compress-under-100kb" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize Image Below 100 KB
            </Link>
            <Link href="/compress-image-under-20kb-50kb/?mode=compress&preset=compress-under-150kb" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Compress Image to 150 KB
            </Link>
            <Link href="/compress-image-under-20kb-50kb/?mode=compress&preset=compress-under-200kb" className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize Image to 200 KB
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
