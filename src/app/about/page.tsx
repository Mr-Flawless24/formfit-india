import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "About FormFit India",
  "Why FormFit India exists: privacy-first in-browser image preparation for Indian exam and government portal applicants.",
  "/about/"
);

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About FormFit India",
          url: `${SITE_URL}/about/`,
          inLanguage: "en-IN",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs label="About FormFit India" path="/about/" />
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
            and Web APIs. The core editors do not require an account or add watermarks. Optional AI features are separate: prompts, editor context, and files you attach can be sent to the configured AI service.
          </p>
          <p>
            Built-in presets reflect common guidelines from UPSC, SSC, NTA, IBPS, GATE, and
            passport forms as convenient defaults. Always double-check the latest official
            notification for your specific application before submitting.
          </p>
          <h2 className="pt-3 text-lg font-semibold text-ink">How to check your result</h2>
          <p>
            File size and image quality are a tradeoff. Compression can remove detail;
            resizing can reduce readability. Check the output dimensions and KB report,
            inspect the image at 100% size, and compare it with the current portal instructions.
            A preset does not guarantee acceptance.
          </p>
          <h2 className="pt-3 text-lg font-semibold text-ink">Project transparency</h2>
          <p>
            The implementation is available in the <a href="https://github.com/Mr-Flawless24/formfit-india" className="text-indigo underline">FormFit India source repository</a>.
            See the <Link href="/privacy/" className="text-indigo underline">privacy policy</Link> for processing details
            and the <Link href="/contact/" className="text-indigo underline">contact page</Link> to report a problem.
            FormFit India is an independent tool and is not affiliated with exam boards or government portals.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
