import type { Metadata } from "next";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://formfitindia.in";

export const metadata: Metadata = {
  title: "FormFit India — Free Photo, Signature & KB Resizer for Indian Forms",
  description:
    "Prepare exam and government portal photos, signatures, and compressed document scans directly in your browser. Exact pixel dimensions and KB range, zero uploads.",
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
              Built for Indian exam and portal uploads (UPSC, SSC, NTA, IBPS, GATE, Passport).
              Every crop, EXIF rotation, and KB target runs locally on your device.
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
