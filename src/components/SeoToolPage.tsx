import { Breadcrumbs } from "./Breadcrumbs";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { faqJsonLd, howToJsonLd, webApplicationJsonLd } from "@/lib/seo";
import type { EditorMode } from "@/lib/types";

interface SeoFaqItem {
  question: string;
  answer: string;
}

interface SpecRow {
  useCase: string;
  dimensions: string;
  kbRange: string;
  format: string;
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
  specHeading?: string;
  specRows?: SpecRow[];
  tips?: Array<{ title: string; body: string }>;
}

const RELATED_KB_LINKS = [
  { href: "/image-resizer-in-kb/", label: "Image Resizer in KB" },
  { href: "/reduce-image-size-in-kb/", label: "Reduce Image Size in KB" },
  { href: "/resize-image-to-20kb/", label: "Resize Image to 20 KB" },
  { href: "/resize-image-to-50kb/", label: "Resize Image to 50 KB" },
  { href: "/resize-image-to-100kb/", label: "Resize Image to 100 KB" },
  { href: "/resize-image-to-200kb/", label: "Resize Image to 200 KB" },
  { href: "/mb-to-kb-image-converter/", label: "MB to KB Converter" },
  { href: "/jpg-png-webp-resizer-in-kb/", label: "JPG, PNG & WebP in KB" },
  { href: "/bulk-image-resizer-in-kb/", label: "Bulk Image Resizer in KB" },
  { href: "/guides/compress-without-blur/", label: "Compress Without Blur Guide" },
];

export function SeoToolPage({
  activePath = "/compress-image/",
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
  specHeading,
  specRows,
  tips,
}: SeoToolPageProps) {
  const normalizedRoute = routePath === "/" ? "/" : `${routePath.replace(/\/+$/, "")}/`;
  const relatedLinks = RELATED_KB_LINKS.filter((item) => item.href !== normalizedRoute);

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={webApplicationJsonLd({
          name: appName,
          path: normalizedRoute,
          description: intro,
          featureList: [
            "100% local in-browser HTML5 Canvas processing with zero server uploads",
            "Binary-search JPEG and WebP quality targeting for exact KB limits",
            "Automatic EXIF orientation correction and 100% Pixel Inspect preview",
            "No sign-up, no watermarks, and custom pixel or cm @ DPI sizing",
          ],
        })}
      />
      <JsonLd
        data={howToJsonLd({
          name: h1,
          description: intro,
          steps: howToSteps,
        })}
      />
      <JsonLd data={faqJsonLd(faqs)} />

      <SiteHeader activePath={activePath} />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label={h1} path={normalizedRoute} />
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
          routePath={normalizedRoute}
        />

        {specRows && specRows.length > 0 && (
          <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
            <h2 className="text-lg font-bold text-ink">
              {specHeading || "Recommended Pixel & File-Size Reference"}
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-line text-inksoft">
                  <tr>
                    <th className="py-2 pr-4 font-semibold">Portal / Document</th>
                    <th className="py-2 pr-4 font-semibold">Typical Dimensions</th>
                    <th className="py-2 pr-4 font-semibold">Target KB Range</th>
                    <th className="py-2 font-semibold">Format</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60 text-ink">
                  {specRows.map((row) => (
                    <tr key={row.useCase}>
                      <td className="py-2 pr-4 font-medium">{row.useCase}</td>
                      <td className="py-2 pr-4">{row.dimensions}</td>
                      <td className="py-2 pr-4">{row.kbRange}</td>
                      <td className="py-2">{row.format}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tips && tips.length > 0 && (
          <section className="mt-8 grid gap-4 sm:grid-cols-3">
            {tips.map((tip) => (
              <div
                key={tip.title}
                className="rounded-2xl border border-line bg-surface p-5 shadow-card"
              >
                <h2 className="text-sm font-bold text-ink">{tip.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-inksoft">{tip.body}</p>
              </div>
            ))}
          </section>
        )}

        <section className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div>
            <h2 className="text-lg font-bold text-ink">{relatedHeading}</h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-inksoft sm:text-sm">
              {howToSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {relatedLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="divide-y divide-line pt-2">
            {faqs.map((f) => (
              <div key={f.question} className="py-3">
                <h3 className="text-sm font-bold text-ink">{f.question}</h3>
                <p className="mt-1 text-xs leading-relaxed text-inksoft sm:text-sm">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
