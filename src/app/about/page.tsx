import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "About FormFit India",
  description:
    "Why FormFit India exists: privacy-first in-browser image preparation for Indian exam and government portal applicants.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          About FormFit India
        </h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-inksoft">
          <p>
            FormFit India was built to solve a frustrating everyday problem for Indian
            students and applicants: preparing exact-pixel, exact-KB photos, signatures,
            and scanned documents without uploading personal IDs or portraits to unknown
            third-party servers.
          </p>
          <p>
            Every resize, EXIF orientation correction, background flatten, and binary-search
            quality pass happens completely inside your browser using standard HTML5 Canvas
            and Web APIs. There are no accounts, no watermarks, and no server-side image storage.
          </p>
          <p>
            Built-in presets reflect common guidelines from UPSC, SSC, NTA, IBPS, GATE, and
            passport forms as convenient defaults. Always double-check the latest official
            notification for your specific application before submitting.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
