import { Breadcrumbs } from "./Breadcrumbs";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE_URL } from "@/lib/site-url";
import type { EditorMode } from "@/lib/types";

interface SeoFaqItem {
  question: string;
  answer: string;
}

interface SeoToolPageProps {
  activePath?: string;
  routePath: string;
  eyebrow: string;
  h1: string;
  intro: string;
  appName: string;
  initialMode: EditorMode;
  initialPresetId: string;
  relatedHeading: string;
  faqs: SeoFaqItem[];
  howToSteps?: string[];
}

export function SeoToolPage({
  activePath = "/compress-image",
  routePath,
  eyebrow,
  h1,
  intro,
  appName,
  initialMode,
  initialPresetId,
  relatedHeading,
  faqs,
  howToSteps = [
    "Upload or drop your JPG, JPEG, PNG, or WebP photo from your phone or computer.",
    "Adjust Max KB (10 KB, 20 KB, 30 KB, 40 KB, 50 KB, 100 KB, 150 KB, 200 KB) or set pixels / cm @ DPI.",
    "Check 100% Pixel Inspect and click Download to save your resized image with zero watermarks.",
  ],
}: SeoToolPageProps) {
  const fullUrl = `${SITE_URL}${routePath}`;

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: appName,
          url: fullUrl,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: h1,
          step: howToSteps.map((text, idx) => ({
            "@type": "HowToStep",
            position: idx + 1,
            text,
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />

      <SiteHeader activePath={activePath} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label={h1} path={routePath} />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            {eyebrow}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {h1}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">{intro}</p>
        </div>

        <EditorApp
          initialMode={initialMode}
          initialPresetId={initialPresetId}
          routePath={routePath}
        />

        <section className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div>
            <h2 className="text-lg font-bold text-ink">{relatedHeading}</h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-inksoft">
              {howToSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/image-resizer-in-kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Image Resizer in KB
            </Link>
            <Link href="/reduce-image-size-in-kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Reduce Image Size in KB
            </Link>
            <Link href="/resize-image-to-20kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize Image to 20 KB
            </Link>
            <Link href="/resize-image-to-50kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize Image to 50 KB
            </Link>
            <Link href="/resize-image-to-100kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize Image to 100 KB
            </Link>
            <Link href="/resize-image-to-200kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Resize Image to 200 KB
            </Link>
            <Link href="/mb-to-kb-image-converter/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              MB to KB Converter
            </Link>
            <Link href="/jpg-png-webp-resizer-in-kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              JPG, PNG &amp; WebP in KB
            </Link>
            <Link href="/bulk-image-resizer-in-kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Bulk Image Resizer in KB
            </Link>
            <Link href="/guides/compress-without-blur/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Compress Without Blur Guide
            </Link>
          </div>

          <div className="divide-y divide-line pt-2">
            {faqs.map((f) => (
              <div key={f.question} className="py-3">
                <h3 className="text-sm font-bold text-ink">{f.question}</h3>
                <p className="mt-1 text-xs leading-relaxed text-inksoft">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
