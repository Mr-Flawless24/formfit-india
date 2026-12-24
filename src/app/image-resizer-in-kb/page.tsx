import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata(
  "Image Resizer in KB - Free Online Tool",
  "Use the image resizer in KB to set your file-size limit, dimensions, and format. Preview quality before downloading. Free, local browser processing.",
  "/image-resizer-in-kb/",
  [
    "image resizer in kb",
    "resize image in kb",
    "photo resizer in kb",
    "image compressor in kb",
    "reduce image size in kb",
    "compress image to kb",
    "picture resizer in kb",
    "online image resizer in kb",
    "free image resizer in kb",
    "change image size in kb",
    "image size reducer in kb",
    "photo size converter in kb",
    "decrease image size in kb",
    "image kb converter",
    "make image smaller in kb",
    "exact kb image resizer",
    "custom kb image compressor",
    "resize image in kb with adjustable quality",
    "image resizer in kb and pixels",
    "resize image in kb and cm",
  ]
);

const faqs = [
  {
    question: "How do I resize an image in KB with adjustable quality?",
    answer:
      "Select your target pixels (width × height) or cm dimensions, set Max KB (e.g. 20 KB, 50 KB, 100 KB, or 200 KB), and enable Auto Enhance Clarity & Contrast if needed. FormFit uses binary-search JPEG/WebP quality optimization to seek your KB limit. Compression can lose detail; inspect the preview and feasibility message before downloading.",
  },
  {
    question: "Can I enter any custom KB value or resize between 20 KB to 50 KB?",
    answer:
      "Yes. Type both Min KB and Max KB (for example Min 20, Max 50) or click one-tap Quick Max chips for 10 KB, 20 KB, 30 KB, 40 KB, 50 KB, 100 KB, 150 KB, and 200 KB.",
  },
  {
    question: "Can I resize image in KB with specific width and height in pixels or cm?",
    answer:
      "Yes. Set exact Width and Height in pixels (such as 200×230 px for SSC/UPSC, 213×213 px / 3.5×2.5 cm for PAN card, 600×600 px for US Visa, or 140×60 px for signature) alongside your KB ceiling.",
  },
];

export default function ImageResizerInKbPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit Image Resizer in KB",
          url: `${SITE_URL}/image-resizer-in-kb/`,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          inLanguage: "en-IN",
          isAccessibleForFree: true,
          screenshot: `${SITE_URL}/og-image.png`,
          publisher: { "@id": `${SITE_URL}/#organization` },
          isPartOf: { "@id": `${SITE_URL}/#website` },
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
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
      <SiteHeader activePath="/compress-image/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="Image Resizer in KB - Free Online Tool" path="/image-resizer-in-kb/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            Free Online Image Size Reducer • Exact KB, Pixels &amp; CM • Zero Uploads
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Image Resizer in KB — Change &amp; Reduce Photo Size to Exact KB Online
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-inksoft">
            Free online <strong>image resizer in KB</strong> and <strong>photo size converter</strong>:
            make any image smaller in KB (10 KB, 20 KB, 30 KB, 40 KB, 50 KB, 100 KB, 150 KB, 200 KB,
            or custom KB) with exact pixel &amp; cm width/height control and zero watermarks.
          </p>
        </div>

        <EditorApp
          initialMode="compress"
          initialPresetId="compress-under-50kb"
          routePath="/image-resizer-in-kb/"
        />

        <section className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            Every Way to Reduce &amp; Convert Picture Size in KB
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <Link href="/mb-to-kb-image-converter/" className="rounded-xl border border-line bg-canvas p-4 hover:border-indigo">
              <p className="font-bold text-ink">MB to KB Image Converter</p>
              <p className="mt-1 text-inksoft">
                Convert large 2 MB–15 MB camera JPG/PNG files into crisp KB uploads.
              </p>
            </Link>
            <Link href="/jpg-png-webp-resizer-in-kb/" className="rounded-xl border border-line bg-canvas p-4 hover:border-indigo">
              <p className="font-bold text-ink">JPG, PNG &amp; WebP in KB</p>
              <p className="mt-1 text-inksoft">
                Targeted JPEG compressor in KB, PNG file size reducer, and WebP converter.
              </p>
            </Link>
            <Link href="/pan-card-passport-photo-resizer-in-kb/" className="rounded-xl border border-line bg-canvas p-4 hover:border-indigo">
              <p className="font-bold text-ink">PAN Card, Passport &amp; Exams</p>
              <p className="mt-1 text-inksoft">
                Resize photo for government exam, SSC, UPSC, PAN card (≤50 KB) &amp; signatures.
              </p>
            </Link>
            <Link href="/sheet-workspace/" className="rounded-xl border border-line bg-canvas p-4 hover:border-indigo">
              <p className="font-bold text-ink">Multiple Image &amp; Batch Studio</p>
              <p className="mt-1 text-inksoft">
                Combine passport photo + signature or compress multiple images in one workspace.
              </p>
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
