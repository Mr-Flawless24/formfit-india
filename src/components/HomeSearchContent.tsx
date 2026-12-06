import Link from "next/link";
import { JsonLd } from "./JsonLd";

const questions = [
  {
    question: "Can a smaller file always keep the same image quality?",
    answer:
      "Not always. JPEG and WebP compression can discard image detail, and reducing dimensions removes pixels. FormFit lets you compare the result and reports when a requested file-size range cannot be met. Use the largest size your application allows.",
  },
  {
    question: "Can I convert an image from MB to KB online for free?",
    answer:
      "Yes. Choose a supported image file, set a KB ceiling, and compare the output. Large images can take longer on mobile devices, and a very small limit may require reducing dimensions. Check the result before downloading.",
  },
  {
    question: "How do I resize a JPG, JPEG, PNG, or WebP file size in KB?",
    answer:
      "Use the format accepted by your destination portal. JPEG suits many photos, PNG can preserve transparency, and WebP is useful where supported. Set your dimensions and KB limit, then inspect the output for artifacts.",
  },
  {
    question: "How do I resize a photo to 20 KB–50 KB for PAN Card, SSC, UPSC, Passport, or Visas?",
    answer:
      "Start with a preset, then enter the dimensions and file-size range in your current application instructions. Requirements differ between portals and can change. Some applications require a live photo rather than an uploaded file.",
  },
  {
    question: "Can I compress multiple images or combine photo + signature below it in KB?",
    answer:
      "Use the bulk image compressor to process separate files with a shared size limit. Use the photo and signature sheet maker when you want several images combined into one canvas. Check each output before submission.",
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
          Use FormFit India as your{" "}
          <Link href="/image-resizer-in-kb/" className="font-semibold text-indigo underline">
            image resizer in KB
          </Link>{" "}
          and{" "}
          <Link href="/mb-to-kb-image-converter/" className="font-semibold text-indigo underline">
            MB to KB image converter
          </Link>
          . Set a maximum file size and compare the output quality{" "}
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
            photo and signature sheet maker
          </Link>
          ? These image tools process files locally and add no watermark.
        </p>
      </div>

      {/* Quick KB target intent directory */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-canvas p-4">
          <h3 className="text-sm font-bold text-ink">Specific KB Size Targets</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-inksoft">
            Choose a common size limit or enter your own. The output report tells you whether the result meets that range. A target is not a guarantee that every source image will fit.
          </p>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-4">
          <h3 className="text-sm font-bold text-ink">MB to KB &amp; JPG / PNG / WebP</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-inksoft">
            Reduce large camera pictures by balancing dimensions and compression. JPEG and WebP may discard detail; PNG palette reduction can change colors. Inspect small text and facial detail before submitting.
          </p>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-4">
          <h3 className="text-sm font-bold text-ink">Passport, PAN Card &amp; Govt Forms</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-inksoft">
            Start with an exam or document preset, then verify the current application instructions. Dimensions, recency, background, and live-photo rules can differ. FormFit is not an official acceptance checker.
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
