import type { Metadata } from "next";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://formfitindia.in";

export const metadata: Metadata = {
  title: "FormFit India — Free Photo, Signature & KB Resizer (India & Global Visas)",
  description:
    "Prepare Indian exam (UPSC, SSC, NTA, IBPS, GATE) and global visa (US 2x2, UK/Schengen 35x45 mm) photos, signatures, and compressed scans in-browser. Zero uploads.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FormFit India",
          url: SITE_URL,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          description:
            "In-browser photo resizer, signature flattener, and KB compressor for Indian exam and government forms without server uploads.",
        }}
      />
      <SiteHeader activePath="/" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Resize Photos, Signatures &amp; Exact KB — Without Uploading
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
              Built for Indian exam portals (UPSC, SSC, NTA, IBPS, GATE) and global visa
              uploads (US 2×2 in, UK/Schengen 35×45 mm). Every crop, EXIF rotation, and KB
              target runs locally on your device.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-medium">
            <span className="rounded-full bg-white px-3 py-1 text-ink ring-1 ring-stone-200">
              No Account
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-ink ring-1 ring-stone-200">
              No Watermark
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-ink ring-1 ring-stone-200">
              Magic-Byte Verified
            </span>
          </div>
        </div>

        <EditorApp initialMode="photo" routePath="/" />

        <section
          aria-labelledby="popular-presets-heading"
          className="mt-12 rounded-2xl border border-stone-200 bg-white p-6 shadow-card"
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
              className="rounded-xl border border-stone-200 bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              SSC CGL / CHSL (200×230 • 20–50 KB)
            </Link>
            <Link
              href="/upsc-photo-signature-resizer/"
              className="rounded-xl border border-stone-200 bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              UPSC OTR Photo &amp; Signature
            </Link>
            <Link
              href="/nta-neet-jee-photo-resizer/"
              className="rounded-xl border border-stone-200 bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              NTA NEET / JEE (10–200 KB)
            </Link>
            <Link
              href="/ibps-gate-photo-resizer/"
              className="rounded-xl border border-stone-200 bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              IBPS Banking &amp; GATE / JAM
            </Link>
            <Link
              href="/us-visa-passport-photo-resizer/"
              className="rounded-xl border border-stone-200 bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              US Visa DS-160 (2×2 in / 600×600)
            </Link>
            <Link
              href="/uk-schengen-visa-photo-resizer/"
              className="rounded-xl border border-stone-200 bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              UK / Schengen / Global (35×45 mm)
            </Link>
            <Link
              href="/compress-image-under-20kb-50kb/"
              className="rounded-xl border border-stone-200 bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              Compress Under 20 KB / 50 KB
            </Link>
            <Link
              href="/banking-ibps-sbi-photo-resizer/"
              className="rounded-xl border border-stone-200 bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              Banking (IBPS / SBI 4-in-1)
            </Link>
            <Link
              href="/hsc-ssc-board-exam-photo-resizer/"
              className="rounded-xl border border-stone-200 bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
            >
              HSC / 10th-12th Board &amp; CET
            </Link>
            <Link
              href="/rrb-railway-defence-photo-resizer/"
              className="rounded-xl border border-stone-200 bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo/50 hover:text-indigo"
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

        <section
          aria-labelledby="guides-heading"
          className="mt-12 grid gap-4 sm:grid-cols-3"
        >
          <h2 id="guides-heading" className="sr-only">
            Preparation guides
          </h2>
          <Link
            href="/guides/passport-photo-requirements"
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-card transition hover:border-indigo/40"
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
            href="/guides/signature-scan-guide"
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-card transition hover:border-indigo/40"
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
            href="/guides/compress-without-blur"
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-card transition hover:border-indigo/40"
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
      </main>
      <SiteFooter />
    </div>
  );
}
