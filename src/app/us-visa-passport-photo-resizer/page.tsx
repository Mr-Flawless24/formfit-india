import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { faqJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import Link from "next/link";
import { EditorApp } from "@/components/editor/EditorApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "US Visa Photo Resizer - 600 x 600",
  "Crop a digital photo to 600×600 px (2×2 inch) JPEG under 240 KB for US DS-160, visa, or passport applications privately in your browser.",
  "/us-visa-passport-photo-resizer/",
  [
    "us visa photo resizer 600x600",
    "ds 160 photo resizer 240kb",
    "2x2 inch passport photo maker",
    "us passport photo crop online",
    "600x600 pixel photo converter",
  ]
);

const FAQS = [
  {
    question: "What are the digital photo requirements for US DS-160 and US Passport?",
    answer:
      "The US Department of State requires a square 1:1 sRGB JPEG between 600 × 600 px and 1200 × 1200 px, file size at or under 240 KB, with a plain white or off-white background and no eyeglasses.",
  },
  {
    question: "How large should my head be inside the 600 × 600 px US visa photo?",
    answer:
      "Your head from the bottom of the chin to the top of the hair should occupy 50% to 69% of the total image height, with eyes positioned between 56% and 69% from the bottom edge.",
  },
  {
    question: "Are my US visa photos uploaded to any cloud server?",
    answer:
      "No. Cropping, EXIF orientation correction, and ≤ 240 KB JPEG compression run 100% locally inside your browser with zero uploads and zero watermarks.",
  },
];

export default function UsVisaPhotoPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={webApplicationJsonLd({
          name: "FormFit US Visa & Passport Photo Resizer",
          path: "/us-visa-passport-photo-resizer/",
          description:
            "Crop a digital photo to 600×600 px (2×2 inch) JPEG under 240 KB for US DS-160, visa, or passport applications privately in your browser.",
          featureList: [
            "Square 600×600 px (2×2 inch) DS-160 preset",
            "Automatic ≤ 240 KB sRGB JPEG binary-search compression",
            "Centered head-height alignment guide with zero server uploads",
          ],
        })}
      />
      <JsonLd data={faqJsonLd(FAQS)} />
      <SiteHeader activePath="/photo-resizer/" />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs label="US Visa Photo Resizer - 600 x 600" path="/us-visa-passport-photo-resizer/" />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo">
            US DS-160 • B1/B2 • F1 • H1B • DV Lottery • US Passport
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            US Visa &amp; Passport Photo Resizer (2×2 Inch / 600×600 px)
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-inksoft">
            Pre-set to <strong>600 × 600 px</strong> square JPEG at <strong>≤ 240 KB</strong>{" "}
            with a centered head-alignment oval and automatic EXIF upright fix—ready for
            DS-160 and travel portal checks.
          </p>
        </div>

        <EditorApp
          initialMode="photo"
          initialPresetId="photo-us-visa"
          routePath="/us-visa-passport-photo-resizer/"
        />

        <section className="mt-10 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">
            2×2 Inch (600×600 px) US Photo Guidelines
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3 text-xs leading-relaxed text-inksoft sm:text-sm">
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">Square 1:1 Aspect Ratio</p>
              <p className="mt-1">
                Minimum 600 × 600 px (or enter 1200 × 1200 px for higher DPI) with
                Max KB set to 240 KB in sRGB JPEG format.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">50–69% Head Height</p>
              <p className="mt-1">
                Use Zoom and the Face Guide oval so your head from chin to top of hair
                occupies roughly 50–69% of the frame height.
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-4">
              <p className="font-bold text-ink">No Eyeglasses or Shadows</p>
              <p className="mt-1">
                Take your photo facing soft daylight against an unpatterned white/off-white
                wall with neutral expression and eyes open.
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <Link href="/uk-schengen-visa-photo-resizer/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              UK &amp; Schengen Visa (35×45 mm)
            </Link>
            <Link href="/guides/passport-photo-requirements/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Passport Photo Framing Guide
            </Link>
            <Link href="/pan-card-passport-photo-resizer-in-kb/" className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-semibold text-ink hover:border-indigo hover:text-indigo">
              Indian Passport &amp; PAN Photo
            </Link>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">US Visa DS-160 Photo FAQs</h2>
          <div className="mt-2 divide-y divide-line">
            {FAQS.map((f) => (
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
