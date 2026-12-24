import { Breadcrumbs } from "@/components/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Privacy Policy",
  "FormFit India processes every photo and signature 100% locally in your browser. Optional first-party metrics use daily-rotating anonymous IDs only.", "/privacy");

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader activePath="/privacy/" />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs label="Privacy Policy" path="/privacy/" />
        <h1 className="text-3xl font-bold tracking-tight text-ink">Privacy Policy</h1>
        <div className="mt-6 space-y-5 text-sm leading-relaxed text-inksoft">
          <section>
            <h2 className="text-base font-bold text-ink">1. Zero Image Uploads</h2>
            <p className="mt-1">
              All image validation (magic-byte checks), EXIF rotation, cropping, background
              flattening, and KB compression execute strictly on your device in browser memory.
              Images used in these editors are not uploaded for processing. If you explicitly
              attach an image or document to the optional AI assistant, that attachment and
              your prompt can be sent to the configured AI service. Do not attach information
              you do not want that service to process.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">2. Shareable Preset Links</h2>
            <p className="mt-1">
              When you copy a shareable settings link, only configuration parameters (mode,
              preset ID, pixel width/height, KB range, format, and framing numbers) are
              placed in the URL query string. No image bytes or filenames are ever encoded.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">
              3. Consent-Gated First-Party Analytics
            </h2>
            <p className="mt-1">
              Analytics are disabled by default until you explicitly click &ldquo;Allow
              Anonymous Counts&rdquo; in the consent banner or footer. Even when enabled,
              we do not set tracking cookies or store IP addresses; we send only aggregate
              tool-usage events with a random ID that rotates every UTC midnight. You can
              opt out anytime using the toggle in the footer.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
