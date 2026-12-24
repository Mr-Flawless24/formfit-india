import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PdfToolsDirectory } from "@/components/pdf/PdfToolsDirectory";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { PDF_TOOLS } from "@/lib/pdf/catalog";
import { faqJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata(
  "PDF Converter Tools - Free & Private",
  "Convert to and from PDF locally: JPG, Word, PowerPoint, Excel, HTML to PDF, plus PDF to JPG, Word, PowerPoint, Excel, and PDF/A. Zero uploads.",
  "/pdf-tools/",
  [
    "pdf converter online free",
    "convert to pdf",
    "convert from pdf",
    "jpg to pdf",
    "pdf to word",
    "pdf to jpg",
    "pdf to pdf/a",
    "private browser pdf tools",
  ]
);

const HUB_FAQS = [
  {
    question: "Are my PDFs, resumes, or bank statements uploaded to a server?",
    answer:
      "No. All 10 PDF conversion tools execute 100% locally inside your browser using HTML5 Canvas, pdf-lib, Mozilla PDF.js, JSZip, Mammoth, and SheetJS. Nothing leaves your device.",
  },
  {
    question: "Which formats can I convert to and from PDF?",
    answer:
      "Convert to PDF from JPG/PNG/WebP images, Word (.docx), PowerPoint (.pptx), Excel (.xlsx/.xls/.csv), and HTML markup. Convert from PDF to JPG/PNG/WebP images (with ZIP & optional Max KB), editable Word (.docx), PowerPoint (.pptx), Excel (.xlsx/.csv), and archival PDF/A-2b.",
  },
  {
    question: "Is there a watermark, login, or subscription fee?",
    answer:
      "No. Every PDF converter on FormFit India is free to use without accounts, email gates, or watermarks.",
  },
];

export default function PdfToolsHubPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "FormFit India PDF Converter Suite",
          url: `${SITE_URL}/pdf-tools/`,
          description:
            "Free 100% in-browser suite of 10 Convert-to-PDF and Convert-from-PDF tools with zero uploads and zero watermarks.",
          inLanguage: "en-IN",
          publisher: { "@id": `${SITE_URL}/#organization` },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: PDF_TOOLS.map((tool, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: tool.shortLabel,
              url: `${SITE_URL}${tool.route}`,
            })),
          },
        }}
      />
      <JsonLd data={faqJsonLd(HUB_FAQS)} />

      <SiteHeader activePath="/pdf-tools/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <Breadcrumbs label="PDF Tools" path="/pdf-tools/" />

        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            10-in-1 PDF Suite • Zero Server Uploads • No Watermark
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Convert to PDF &amp; Convert from PDF — Free, Private Browser Tools
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-inksoft">
            Choose any converter below to process resumes, exam documents, slide decks,
            spreadsheets, web pages, and archival PDF/A files strictly inside your own browser
            memory. No account required and zero files leave your device.
          </p>
        </div>

        <PdfToolsDirectory />

        {/* Format capability summary table */}
        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <h2 className="text-lg font-bold text-ink">
            Client-Side PDF Conversion Summary
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-line text-inksoft">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Tool</th>
                  <th className="py-2 pr-4 font-semibold">Input</th>
                  <th className="py-2 pr-4 font-semibold">Output</th>
                  <th className="py-2 font-semibold">Key Highlight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 text-ink">
                <tr>
                  <td className="py-2 pr-4 font-medium"><Link href="/jpg-to-pdf/" className="text-indigo hover:underline">JPG to PDF</Link></td>
                  <td className="py-2 pr-4">JPG / PNG / WebP</td>
                  <td className="py-2 pr-4">PDF</td>
                  <td className="py-2 text-inksoft">Reorder, EXIF upright fix, A4/Letter, quality/KB cap</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium"><Link href="/word-to-pdf/" className="text-indigo hover:underline">Word to PDF</Link></td>
                  <td className="py-2 pr-4">.docx</td>
                  <td className="py-2 pr-4">PDF</td>
                  <td className="py-2 text-inksoft">Formatted preview + direct PDF + Print vector PDF</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium"><Link href="/powerpoint-to-pdf/" className="text-indigo hover:underline">PowerPoint to PDF</Link></td>
                  <td className="py-2 pr-4">.pptx</td>
                  <td className="py-2 pr-4">16:9 PDF</td>
                  <td className="py-2 text-inksoft">Slide backgrounds, text, embedded images</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium"><Link href="/excel-to-pdf/" className="text-indigo hover:underline">Excel to PDF</Link></td>
                  <td className="py-2 pr-4">.xlsx / .xls / .csv</td>
                  <td className="py-2 pr-4">PDF Tables</td>
                  <td className="py-2 text-inksoft">Multi-sheet picker, landscape, repeating headers</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium"><Link href="/html-to-pdf/" className="text-indigo hover:underline">HTML to PDF</Link></td>
                  <td className="py-2 pr-4">.html / Markup</td>
                  <td className="py-2 pr-4">PDF</td>
                  <td className="py-2 text-inksoft">Script-free sandbox preview + Print vector PDF</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium"><Link href="/pdf-to-jpg/" className="text-indigo hover:underline">PDF to JPG</Link></td>
                  <td className="py-2 pr-4">PDF</td>
                  <td className="py-2 pr-4">JPG / PNG / WebP</td>
                  <td className="py-2 text-inksoft">Mozilla PDF.js, DPI scale, Max KB cap, ZIP download</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium"><Link href="/pdf-to-word/" className="text-indigo hover:underline">PDF to Word</Link></td>
                  <td className="py-2 pr-4">PDF</td>
                  <td className="py-2 pr-4">.docx</td>
                  <td className="py-2 text-inksoft">Editable text + heading detection + scanned fallback</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium"><Link href="/pdf-to-powerpoint/" className="text-indigo hover:underline">PDF to PowerPoint</Link></td>
                  <td className="py-2 pr-4">PDF</td>
                  <td className="py-2 pr-4">.pptx</td>
                  <td className="py-2 text-inksoft">High-res slide visuals + Speaker Notes text</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium"><Link href="/pdf-to-excel/" className="text-indigo hover:underline">PDF to Excel</Link></td>
                  <td className="py-2 pr-4">PDF</td>
                  <td className="py-2 pr-4">.xlsx / .csv</td>
                  <td className="py-2 text-inksoft">Row/column clustering + interactive table preview</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium"><Link href="/pdf-to-pdfa/" className="text-indigo hover:underline">PDF to PDF/A</Link></td>
                  <td className="py-2 pr-4">PDF</td>
                  <td className="py-2 pr-4">PDF/A-2b</td>
                  <td className="py-2 text-inksoft">XMP metadata, sRGB ICC OutputIntent, flatten option</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 divide-y divide-line">
            {HUB_FAQS.map((f) => (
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
