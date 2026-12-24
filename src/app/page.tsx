import { HomeSearchContent } from "@/components/HomeSearchContent";
import { HomeHero } from "@/components/HomeHero";
import { PdfToolsDirectory } from "@/components/pdf/PdfToolsDirectory";
import { pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

import { SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata(
  "FormFit India (Form Fit) - Photo & Signature Resizer",
  "FormFit India (Form Fit) helps you resize photos and signatures, set KB limits, and prepare application images. Free browser tools with no watermark.",
  "/",
  [
    "image resizer in kb",
    "resize image in kb",
    "photo resizer in kb",
    "signature resizer online",
    "reduce image size in kb",
    "ssc upsc photo resizer",
    "passport photo resizer india",
    "formfit india",
  ]
);

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={webApplicationJsonLd({
          name: "FormFit India",
          path: "/",
          description:
            "In-browser photo resizer, signature flattener, and KB compressor for Indian exam and government forms without server uploads.",
          featureList: [
            "Exact pixel and cm @ DPI photo resizing for UPSC, SSC, NTA NEET/JEE, IBPS, GATE, RRB, PAN, and global visas",
            "Signature paper-background cleanup and automatic white-canvas JPEG flattening",
            "10-step binary-search KB compression (10 KB to 500 KB) with 100% Pixel Inspect",
            "100% local in-browser processing with zero server uploads and zero watermarks",
          ],
        })}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          url: `${SITE_URL}/`,
          name: "FormFit India",
          alternateName: ["Form Fit", "FormFit", "Form Fit India"],
          description:
            "Free in-browser photo, signature, and exact-KB image resizer for Indian competitive exams, government portals, and global visa applications.",
          inLanguage: "en-IN",
          publisher: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <SiteHeader activePath="/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <HomeHero />
        <div className="compatibility-strip"><span>MADE FOR YOUR NEXT MOVE</span><div><span>UPSC</span><span>SSC</span><span>NEET / JEE</span><span>IBPS</span><span>GATE</span><span>GLOBAL VISAS</span></div></div>
        <section id="workspace" className="workspace-section" aria-labelledby="workspace-heading">
          <div className="section-heading"><div><p className="eyebrow">THE WORKSPACE</p><h2 id="workspace-heading">Your image. A perfect fit.</h2></div><p>Choose an image. Fine-tune the details. You&rsquo;re ready.</p></div>
          <EditorApp initialMode="photo" routePath="/" />
        </section>
        <section className="steps-strip" aria-label="How it works">
          <div><span>01</span><h3>Start with your image</h3><p>A photo, signature, or scan. It stays on your device.</p></div>
          <div><span>02</span><h3>Make it portal-ready</h3><p>Pick a preset, adjust the crop, and set your KB limit.</p></div>
          <div><span>03</span><h3>Download. Move forward.</h3><p>Export your image without an account or watermark.</p></div>
        </section>

        <section
          aria-labelledby="popular-presets-heading"
          className="preset-directory mt-12 rounded-2xl border border-line bg-surface p-6 shadow-card"
        >
          <h2 id="popular-presets-heading" className="text-lg font-bold text-ink">
            Popular Exam &amp; Global Visa Presets
          </h2>
          <p className="mt-1 text-xs text-inksoft">
            Jump straight into pre-configured pixel and KB limits for India and international portals.
          </p>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/ssc-photo-signature-resizer/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              SSC CGL / CHSL (200×230 • 20–50 KB)
            </Link>
            <Link
              href="/upsc-photo-signature-resizer/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              UPSC OTR Photo &amp; Signature
            </Link>
            <Link
              href="/nta-neet-jee-photo-resizer/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              NTA NEET / JEE (10–200 KB)
            </Link>
            <Link
              href="/ibps-gate-photo-resizer/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              IBPS Banking &amp; GATE / JAM
            </Link>
            <Link
              href="/us-visa-passport-photo-resizer/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              US Visa DS-160 (2×2 in / 600×600)
            </Link>
            <Link
              href="/uk-schengen-visa-photo-resizer/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              UK / Schengen / Global (35×45 mm)
            </Link>
            <Link
              href="/image-resizer-in-kb/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              Image Resizer in KB (10–200 KB Custom)
            </Link>
            <Link
              href="/reduce-image-size-in-kb/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              Reduce Image Size in KB Free
            </Link>
            <Link
              href="/bulk-image-resizer-in-kb/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              Bulk Multi-Image Compressor in KB
            </Link>
            <Link
              href="/mb-to-kb-image-converter/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              MB to KB Image Converter Online
            </Link>
            <Link
              href="/jpg-png-webp-resizer-in-kb/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              JPG / JPEG / PNG / WebP Resizer in KB
            </Link>
            <Link
              href="/pan-card-passport-photo-resizer-in-kb/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              PAN Card &amp; Passport Photo in KB
            </Link>
            <Link
              href="/compress-image-under-20kb-50kb/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              Compress Under 20 KB / 50 KB / 100 KB
            </Link>
            <Link
              href="/banking-ibps-sbi-photo-resizer/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              Banking (IBPS / SBI 4-in-1)
            </Link>
            <Link
              href="/hsc-ssc-board-exam-photo-resizer/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              HSC / 10th-12th Board &amp; CET
            </Link>
            <Link
              href="/rrb-railway-defence-photo-resizer/"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              Railway RRB &amp; Defence Exams
            </Link>
            <Link
              href="/sheet-workspace/"
              className="rounded-xl border border-indigo/30 bg-indigo-soft px-3.5 py-2.5 text-xs font-bold text-indigo-deep transition hover:bg-indigo hover:text-white"
            >
              Open 16:9 Photo + Signature Sheet →
            </Link>
            <Link
              href="/exams/"
              className="rounded-xl border border-indigo/30 bg-indigo-soft px-3.5 py-2.5 text-xs font-bold text-indigo-deep transition hover:bg-indigo hover:text-white"
            >
              View All Competitive Exams →
            </Link>
          </div>
        </section>

        <div className="mt-12">
          <PdfToolsDirectory
            heading="Convert to PDF & Convert from PDF"
            subheading="10 private browser-only PDF converters — JPG, Word, PowerPoint, Excel, HTML, and archival PDF/A-2b with zero uploads and zero watermarks."
          />
        </div>

        <section
          aria-labelledby="guides-heading"
          className="guide-grid mt-12 grid gap-4 sm:grid-cols-3"
        >
          <h2 id="guides-heading" className="sr-only">
            Preparation guides
          </h2>
          <Link
            href="/guides/passport-photo-requirements/"
            className="rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:border-indigo/40"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
              Guide 1
            </p>
            <h3 className="mt-1 text-base font-bold text-ink">
              Passport &amp; Exam Photo Framing
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-inksoft">
              How much head space to keep, lighting rules, and why 200 × 230 px
              avoids squished faces.
            </p>
          </Link>

          <Link
            href="/guides/signature-scan-guide/"
            className="rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:border-indigo/40"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
              Guide 2
            </p>
            <h3 className="mt-1 text-base font-bold text-ink">
              Clean Signature Scans &amp; JPEG Flatten
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-inksoft">
              Avoid black-box transparent PNG rejections and grey paper shadows in
              140 × 60 px boxes.
            </p>
          </Link>

          <Link
            href="/guides/compress-without-blur/"
            className="rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:border-indigo/40"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
              Guide 3
            </p>
            <h3 className="mt-1 text-base font-bold text-ink">
              Hit 20–50 KB Without Blurry Text
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-inksoft">
              Understand when pixel dimensions vs JPEG quality matter—and when a
              KB target is physically impossible.
            </p>
          </Link>
        </section>
        <HomeSearchContent />
      </main>
      <SiteFooter />
    </div>
  );
}
