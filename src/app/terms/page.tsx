import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Terms of Use",
  "Terms of use, independent-tool notice, and client-side processing disclaimers for FormFit India photo, signature, and KB resizing tools.",
  "/terms/"
);

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs label="Terms of Use" path="/terms/" />
        <h1 className="text-3xl font-bold tracking-tight text-ink">Terms of Use</h1>
        <div className="mt-6 space-y-5 text-sm leading-relaxed text-inksoft">
          <section>
            <h2 className="text-base font-bold text-ink">1. As-Is Client Tool</h2>
            <p className="mt-1">
              FormFit India is provided free of charge on an &ldquo;as-is&rdquo; basis.
              Because all processing runs inside your local browser, output availability and
              codec support (such as WebP encoding) depend on your browser environment.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">
              2. Verify Official Exam &amp; Portal Rules
            </h2>
            <p className="mt-1">
              Exam boards and government portals update pixel, KB, background, and date-stamp
              requirements periodically. Built-in presets are convenience starting points—you
              are responsible for verifying your final downloaded image against the official
              notification before submission.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">
              3. Independent Tool &amp; Privacy
            </h2>
            <p className="mt-1">
              FormFit India is an independent utility and is not affiliated with SSC, UPSC,
              NTA, IBPS, SBI, RRB, or any government or visa authority. Review our{" "}
              <Link href="/privacy/" className="text-indigo underline">
                privacy policy
              </Link>{" "}
              for details on local processing and optional AI attachments.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
