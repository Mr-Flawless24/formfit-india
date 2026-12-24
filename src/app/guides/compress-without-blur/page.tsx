import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { faqJsonLd, pageMetadata, techArticleJsonLd } from "@/lib/seo";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Compress Images Without Excessive Blur",
  "How binary-search JPEG/WebP quality compression works, why PNG resists KB targets, and how to use 100% Pixel Inspect to verify readability.",
  "/guides/compress-without-blur/",
  [
    "compress image without blur",
    "compress photo to 20kb 50kb without losing quality",
    "binary search jpeg compression",
    "why png cannot compress to 50kb",
    "pixel inspect image compressor",
  ]
);

const FAQS = [
  {
    question: "What is the best way to compress a photo under 50 KB without making it blurry?",
    answer:
      "First match the pixel dimensions to what the portal actually requires (for example 200×230 px for SSC/IBPS), then let binary-search JPEG encoding pick the highest quality percentage that fits under 50 KB.",
  },
  {
    question: "Why does PNG produce much larger file sizes than JPEG for photographs?",
    answer:
      "PNG is lossless and designed for flat graphics or transparency, so camera noise and smooth skin gradients take many kilobytes. Converting photographs to JPEG typically cuts size by 5× to 10×.",
  },
  {
    question: "How do I know if my compressed image is still readable before uploading?",
    answer:
      "Toggle 100% Pixel Inspect in FormFit to inspect the actual encoded output blob at 1:1 native pixels rather than a scaled-down browser thumbnail.",
  },
];

export default function CompressWithoutBlurPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={techArticleJsonLd({
          headline: "Hit 20–50 KB Without Blurry Text or Faces",
          description:
            "How binary-search JPEG and WebP compression meets strict KB ceilings while keeping faces and text legible.",
          path: "/guides/compress-without-blur/",
        })}
      />
      <JsonLd data={faqJsonLd(FAQS)} />
      <SiteHeader activePath="/guides/" />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs label="Compress Images Without Excessive Blur" path="/guides/compress-without-blur/" />
        <div className="flex items-center justify-between gap-2 text-xs text-inksoft">
          <Link href="/guides/" className="font-semibold text-indigo hover:underline">
            ← All Guides
          </Link>
          <time dateTime="2026-12-24">Updated December 2026</time>
        </div>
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

        <section className="mt-8 rounded-2xl border border-line bg-surface p-5 shadow-card">
          <h2 className="text-base font-bold text-ink">Frequently Asked Questions</h2>
          <div className="mt-2 divide-y divide-line">
            {FAQS.map((f) => (
              <div key={f.question} className="py-3">
                <h3 className="text-sm font-bold text-ink">{f.question}</h3>
                <p className="mt-1 text-xs leading-relaxed text-inksoft sm:text-sm">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>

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
