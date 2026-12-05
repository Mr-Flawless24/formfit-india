import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "How to report preset updates, browser bugs, or privacy questions for FormFit India.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-3xl font-bold tracking-tight text-ink">Contact</h1>
        <div className="mt-6 space-y-4 rounded-2xl border border-stone-200 bg-white p-6 text-sm leading-relaxed text-inksoft shadow-card">
          <p>
            Need to report a changed exam portal specification, browser compatibility issue,
            or accessibility gap?
          </p>
          <p className="text-ink">
            <strong>Support &amp; Preset Corrections:</strong>{" "}
            <a
              href="mailto:support@formfitindia.in"
              className="text-indigo underline hover:text-indigo-deep"
            >
              support@formfitindia.in
            </a>
          </p>
          <p>
            Please do not attach personal identity documents or private photographs in
            emails—describe the pixel dimensions, KB limits, and browser version instead.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
