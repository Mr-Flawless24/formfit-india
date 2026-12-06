import Link from "next/link";
import { JsonLd } from "./JsonLd";

const questions = [
  {
    question: "How does this free online image resizer in KB work without losing quality?",
    answer:
      "FormFit India adjusts pixel width/height (or cm at 200–300 DPI) alongside binary-search JPEG/WebP quality and PNG palette quantization right inside your browser. It hits your exact KB target (10 KB, 20 KB, 30 KB, 40 KB, 50 KB, 100 KB, 150 KB, 200 KB, or custom KB) while preserving maximum sharpness.",
  },
  {
    question: "Can I convert an image from MB to KB online for free?",
    answer:
      "Yes. Upload any multi-megabyte (2 MB–15 MB) smartphone photo into the MB to KB image converter or main compressor, set your target ceiling (for example 20 KB, 50 KB, 100 KB, or 200 KB), and download the compressed JPG/JPEG/PNG/WebP instantly with zero server uploads.",
  },
  {
    question: "How do I resize a JPG, JPEG, PNG, or WebP file size in KB?",
    answer:
      "Choose JPEG for standard exam and government portals, WebP for smaller high-detail web uploads, or PNG for transparent signatures. Use Quick Max buttons (10 KB to 200 KB) or type any custom KB target to decrease image size cleanly.",
  },
  {
    question: "How do I resize a photo to 20 KB–50 KB for PAN Card, SSC, UPSC, Passport, or Visas?",
    answer:
      "Pick a preset—such as SSC / UPSC (200×230 px, 20–50 KB), PAN Card NSDL/UTIITSL (213×213 px / 3.5×2.5 cm, ≤50 KB), Signature (140×60 px, 10–20 KB), or US/UK Visa—adjust crop & clarity enhancement, and verify 100% Pixel Inspect before saving.",
  },
  {
    question: "Can I compress multiple images or combine photo + signature below it in KB?",
    answer:
      "Yes. Open the 16:9 / 9:16 Multi-Image Studio to load your passport photo and signature together (or multiple document scans), resize layers in pixels, apply exact KB limits, and export cleanly.",
  },
  {
    question: "Are my photos uploaded to a server when resizing to KB?",
    answer:
      "No. Core photo resizing, signature ink cleanup, MB-to-KB compression, and multi-image composition run 100% locally in your browser with zero uploads and zero watermarks. Optional AI tools only send images when you explicitly attach files inside the AI drawer.",
  },
];

export function HomeSearchContent() {
  return (
    <section
      className="mt-12 space-y-8 rounded-2xl border border-line bg-surface p-6 sm:p-8"
      aria-labelledby="form-fit-help"
    >
      <div>
        <p className="eyebrow">EXACT KB, MB-TO-KB &amp; PIXEL CONTROL</p>
        <h2 id="form-fit-help" className="mt-2 text-2xl font-bold tracking-tight text-ink">
          Free Online Image Resizer in KB, Pixels &amp; CM — All Targets &amp; Formats
        </h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-inksoft">
          Use FormFit India as your exact{" "}
          <Link href="/image-resizer-in-kb/" className="font-semibold text-indigo underline">
            image resizer in KB
          </Link>{" "}
          and{" "}
          <Link href="/mb-to-kb-image-converter/" className="font-semibold text-indigo underline">
            MB to KB image converter
          </Link>
          . Reduce picture size cleanly to <strong>10 KB, 20 KB, 30 KB, 40 KB, 50 KB, 100 KB, 150 KB, or 200 KB</strong>{" "}
          in{" "}
          <Link href="/jpg-png-webp-resizer-in-kb/" className="font-semibold text-indigo underline">
            JPG, JPEG, PNG, or WebP
          </Link>{" "}
          with width &amp; height control in pixels or cm. Need a{" "}
          <Link
            href="/pan-card-passport-photo-resizer-in-kb/"
            className="font-semibold text-indigo underline"
          >
            PAN card photo resizer in KB
          </Link>
          ,{" "}
          <Link href="/signature-resizer/" className="font-semibold text-indigo underline">
            signature resizer to 20 KB
          </Link>
          , or{" "}
          <Link href="/sheet-workspace/" className="font-semibold text-indigo underline">
            multiple image compressor in KB
          </Link>
          ? Every tool runs locally with zero watermarks.
        </p>
      </div>

      {/* Quick KB target intent directory */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-canvas p-4">
          <h3 className="text-sm font-bold text-ink">Specific KB Size Targets</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-inksoft">
            One-click presets to compress image to <strong>10 KB</strong>,{" "}
            <strong>20 KB</strong>, <strong>30 KB</strong>, <strong>40 KB</strong>,{" "}
            <strong>50 KB</strong>, <strong>100 KB</strong>, <strong>150 KB</strong>,{" "}
            <strong>200 KB</strong>, or enter any custom KB ceiling between 20 KB and 50 KB.
          </p>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-4">
          <h3 className="text-sm font-bold text-ink">MB to KB &amp; JPG / PNG / WebP</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-inksoft">
            Shrink 2 MB–12 MB camera pictures into clean KB files without losing quality.
            Supports <strong>JPG size reducer</strong>, <strong>JPEG compressor in KB</strong>,{" "}
            <strong>PNG palette compressor in KB</strong>, and lightweight <strong>WebP resizer</strong>.
          </p>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-4">
          <h3 className="text-sm font-bold text-ink">Passport, PAN Card &amp; Govt Forms</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-inksoft">
            Pre-sized for <strong>PAN Card (NSDL / UTIITSL)</strong>, <strong>SSC CGL/CHSL</strong>,{" "}
            <strong>UPSC OTR</strong>, <strong>IBPS/SBI</strong>, <strong>Railway RRB</strong>,{" "}
            <strong>passport</strong> &amp; <strong>visa</strong> forms, and job applications in pixels &amp; cm.
          </p>
        </div>
      </div>

      <div className="divide-y divide-line">
        {questions.map(({ question, answer }) => (
          <details key={question} className="py-4">
            <summary className="cursor-pointer text-sm font-semibold leading-6 text-ink">
              {question}
            </summary>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-inksoft">{answer}</p>
          </details>
        ))}
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: questions.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />
    </section>
  );
}
