import Link from "next/link";
import { JsonLd } from "./JsonLd";

const questions = [
  { question: "What is FormFit India (Form Fit)?", answer: "FormFit India, also called Form Fit, is a free browser-based tool for resizing application photos, preparing signatures, and compressing images to a target KB range. You can use custom dimensions or start with an exam or visa preset." },
  { question: "How do I resize a photo to 200 × 230 pixels?", answer: "Open the photo resizer, choose your image, and set the width to 200 and height to 230 pixels. Adjust the crop to keep the face in frame, select the file format and KB limits requested by your application, then check the output before downloading." },
  { question: "Can I compress an image under 20 KB or 50 KB?", answer: "Choose Compress Image, set your maximum file size to 20 or 50 KB, and inspect the result. The editor adjusts compression and reports whether the target is feasible. If the result is too blurry, try smaller pixel dimensions where your application permits them." },
  { question: "How can I prepare a signature for an online form?", answer: "Sign on plain white paper, take a well-lit photo or scan, and open the signature resizer. Crop away extra paper, enter the required dimensions, and select JPEG if the portal requires it. White-background flattening avoids transparent backgrounds turning black." },
  { question: "Are my images uploaded when I use Form Fit?", answer: "The photo, signature, and compression editors process images locally in your browser. Optional AI features are separate: images or documents you explicitly attach to the AI assistant can be sent to the configured AI service." },
  { question: "Will a preset guarantee my photo is accepted?", answer: "No. Presets are starting points, not official approval. Check the current application instructions for dimensions, file size, background, recency, and any live-photo requirement. Inspect your downloaded file before submitting it." },
];

export function HomeSearchContent() {
  return (
    <section className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8" aria-labelledby="form-fit-help">
      <p className="eyebrow">FORM FIT, MADE SIMPLE</p>
      <h2 id="form-fit-help" className="mt-3 text-2xl font-bold tracking-tight">Free photo and signature tools for your next application</h2>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-inksoft">
        FormFit India (Form Fit) helps you prepare images for online forms without installing an app.
        Use the <Link href="/photo-resizer/" className="text-indigo underline">photo resizer</Link> for pixel dimensions,
        the <Link href="/signature-resizer/" className="text-indigo underline">signature resizer</Link> for a clean signature scan,
        or <Link href="/compress-image-under-20kb-50kb/" className="text-indigo underline">compress an image under 20 KB or 50 KB</Link>.
        Need both on one image? Arrange them in the <Link href="/sheet-workspace/" className="text-indigo underline">photo and signature sheet workspace</Link>.
      </p>
      <div className="mt-6 divide-y divide-line">
        {questions.map(({ question, answer }) => (
          <details key={question} className="py-4">
            <summary className="cursor-pointer text-sm font-semibold leading-6">{question}</summary>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-inksoft">{answer}</p>
          </details>
        ))}
      </div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: questions.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) }} />
    </section>
  );
}
