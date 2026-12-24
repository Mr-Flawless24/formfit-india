import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Compress Images Without Excessive Blur",
  "How binary-search JPEG/WebP quality compression works, why PNG resists KB targets, and how to use 100% Pixel Inspect to verify readability.",
  "/guides/compress-without-blur/"
);

export default function CompressWithoutBlurPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: "Hit 20–50 KB Without Blurry Text or Faces",
          description:
            "How binary-search JPEG and WebP compression meets strict KB ceilings while keeping faces and text legible.",
          url: `${SITE_URL}/guides/compress-without-blur/`,
          mainEntityOfPage: `${SITE_URL}/guides/compress-without-blur/`,
          image: `${SITE_URL}/og-image.png`,
          inLanguage: "en-IN",
          author: { "@type": "Organization", name: "FormFit India", url: `${SITE_URL}/` },
          publisher: { "@type": "Organization", name: "FormFit India", url: `${SITE_URL}/` },
        }}
      />
      <SiteHeader activePath="/guides/" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs label="Compress Images Without Excessive Blur" path="/guides/compress-without-blur/" />
        <Link href="/guides/" className="text-xs font-semibold text-indigo hover:underline">
          ← All Guides
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">
          Hit 20–50 KB Without Blurry Text or Faces
        </h1>
        <p className="mt-2 text-sm text-inksoft">
          Naive compressors pick a single low quality like 30% and hope for the best.
          Instead, FormFit India binary-searches quality across 10 steps to keep the
          highest visual fidelity that stays below your KB ceiling.
        </p>

        {/* Custom SVG Diagram */}
        <figure className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-card">
          <svg
            viewBox="0 0 640 240"
            role="img"
            aria-label="Chart showing binary-search quality convergence to target KB range without overshooting or wasting quality"
            className="w-full"
          >
            <rect width="640" height="240" rx="14" fill="#FAF7F2" />
            {/* Axes */}
            <line x1="70" y1="190" x2="590" y2="190" stroke="#57534E" strokeWidth="2" />
            <line x1="70" y1="30" x2="70" y2="190" stroke="#57534E" strokeWidth="2" />
            {/* Target KB band */}
            <rect x="72" y="88" width="516" height="44" fill="#EEF2FF" />
            <text x="580" y="106" textAnchor="end" fontSize="11" fontWeight="700" fill="#312E81">
              Target Band (20–50 KB)
            </text>
            {/* Quality vs Size curve */}
            <path
              d="M84 176 Q 260 165, 360 112 T 560 44"
              fill="none"
              stroke="#3730A3"
              strokeWidth="3.5"
            />
            {/* Sweet spot dot */}
            <circle cx="385" cy="98" r="7" fill="#C2410C" />
            <text x="398" y="94" fontSize="12" fontWeight="700" fill="#C2410C">
              Highest Q inside ceiling
            </text>
            <text x="330" y="216" textAnchor="middle" fontSize="12" fill="#57534E">
              JPEG / WebP Quality (5% → 98%)
            </text>
            <text
              x="28"
              y="112"
              textAnchor="middle"
              fontSize="12"
              fill="#57534E"
              transform="rotate(-90 28 112)"
            >
              Output KB
            </text>
          </svg>
          <figcaption className="mt-3 text-xs text-inksoft">
            Binary search finds the highest quality inside the allowed KB band—never
            over-compressing when 88% quality already fits under 50 KB.
          </figcaption>
        </figure>

        <article className="mt-8 space-y-5 text-sm leading-relaxed text-ink">
          <section>
            <h2 className="text-lg font-bold">1. Check 100% Pixel Inspect before downloading</h2>
            <p className="mt-1 text-inksoft">
              A 1200 px document squeezed under 40 KB can look okay when zoomed out on a phone
              screen, yet be unreadable at 1:1 pixels. Toggle <strong>100% Pixel Inspect</strong>{" "}
              to inspect the exact encoded output blob before submitting.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">2. Why FormFit gives honest feasibility warnings</h2>
            <p className="mt-1 text-inksoft">
              Some constraints conflict—for instance, asking for a 4000 × 3000 px lossless PNG
              under 50 KB, or asking a tiny 140 × 60 px white signature to exceed 20 KB. Instead
              of silently outputting an invalid file, FormFit reports the exact verified byte size
              and tells you which setting to adjust.
            </p>
          </section>
        </article>

        <div className="mt-8 rounded-2xl bg-indigo-soft p-5">
          <p className="text-sm font-bold text-indigo-deep">
            Compress a document or image now
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/compress-image/"
              className="inline-block rounded-xl bg-indigo px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-deep"
            >
              Open Compress Image →
            </Link>
            <Link
              href="/resize-image-to-50kb/"
              className="inline-block rounded-xl border border-indigo/30 bg-surface px-4 py-2 text-xs font-semibold text-indigo-deep hover:border-indigo"
            >
              Resize to 50 KB →
            </Link>
            <Link
              href="/mb-to-kb-image-converter/"
              className="inline-block rounded-xl border border-indigo/30 bg-surface px-4 py-2 text-xs font-semibold text-indigo-deep hover:border-indigo"
            >
              MB to KB Converter →
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
