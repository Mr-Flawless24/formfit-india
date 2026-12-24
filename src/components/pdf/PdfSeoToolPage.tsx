import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPdfTool, type PdfToolId } from "@/lib/pdf/catalog";
import { faqJsonLd, howToJsonLd, webApplicationJsonLd } from "@/lib/seo";
import { PdfConverterApp } from "./PdfConverterApp";
import { PdfToolsDirectory } from "./PdfToolsDirectory";

export function PdfSeoToolPage({ toolId }: { toolId: PdfToolId }) {
  const tool = getPdfTool(toolId);
  const relatedTools = tool.relatedToolIds.map((id) => getPdfTool(id));

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={webApplicationJsonLd({
          name: `FormFit ${tool.shortLabel}`,
          path: tool.route,
          description: tool.metaDescription,
          featureList: tool.highlights.map((h) => h.title),
        })}
      />
      <JsonLd
        data={howToJsonLd({
          name: `How to use ${tool.shortLabel}`,
          description: tool.metaDescription,
          steps: tool.howToSteps,
        })}
      />
      <JsonLd data={faqJsonLd(tool.faqs)} />

      <SiteHeader activePath="/pdf-tools/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label={tool.shortLabel} path={tool.route} />

        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            {tool.eyebrow}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {tool.h1}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">{tool.intro}</p>
        </div>

        <PdfConverterApp toolId={toolId} />

        {/* Feature Highlights + How-To + Contextual Links + FAQs */}
        <section className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div className="grid gap-4 sm:grid-cols-3">
            {tool.highlights.map((item) => (
              <div key={item.title} className="rounded-xl border border-line bg-canvas p-4">
                <h2 className="text-sm font-bold text-ink">{item.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-inksoft">{item.detail}</p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink">
              How to Convert {tool.shortLabel} Privately Online
            </h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-inksoft sm:text-sm">
              {tool.howToSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Link
              href="/pdf-tools/"
              className="rounded-lg border border-indigo/40 bg-indigo-soft px-3 py-1.5 font-semibold text-indigo-deep hover:bg-indigo hover:text-white"
            >
              All 10 PDF Tools →
            </Link>
            {relatedTools.map((rt) => (
              <Link
                key={rt.id}
                href={rt.route}
                className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo"
              >
                {rt.shortLabel}
              </Link>
            ))}
            {tool.relatedAppLinks.map((lnk) => (
              <Link
                key={lnk.href}
                href={lnk.href}
                className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo"
              >
                {lnk.label}
              </Link>
            ))}
          </div>

          <div className="divide-y divide-line pt-2">
            {tool.faqs.map((f) => (
              <div key={f.question} className="py-3">
                <h3 className="text-sm font-bold text-ink">{f.question}</h3>
                <p className="mt-1 text-xs leading-relaxed text-inksoft sm:text-sm">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick two-column switcher matching the iconic Convert-to / Convert-from grid */}
        <div className="mt-10">
          <PdfToolsDirectory
            activeToolId={toolId}
            compact
            heading="Switch to Another PDF Converter"
            subheading="All 10 conversions run 100% locally in your browser with zero uploads and zero watermarks."
          />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
