import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Resize Image to 100 KB",
  "Reduce a photo to a 100 KB limit with a live quality preview. Balance pixel dimensions and compression before downloading a watermark-free file.",
  "/resize-image-to-100kb/",
  [
    "resize image to 100kb",
    "reduce photo size to 100kb",
    "image compressor under 100kb",
    "resize image below 100kb",
    "resize jpeg to 100kb",
  ]
);

export default function ResizeImageTo100KbPage() {
  return (
    <SeoToolPage
      routePath="/resize-image-to-100kb/"
      eyebrow="100 KB Document & Form Photo Target"
      h1="Resize Image to 100 KB Online Free — Compress Below 100 KB"
      intro="Pre-configured for ≤ 100 KB output while preserving up to 1200 px edge detail. Ideal for marksheets, certificates, handwritten declarations, and high-clarity portal photos."
      appName="FormFit Resize Image to 100 KB"
      initialMode="compress"
      initialPresetId="compress-under-100kb"
      relatedHeading="How to Resize JPEG or PNG Images Below 100 KB"
      faqs={[
        {
          question: "Will resizing below 100 KB keep certificate text sharp?",
          answer:
            "Yes. Keeping max width/height around 1000–1200 px in JPEG lets text documents fit cleanly under 100 KB with full legibility. Use 100% Pixel Inspect to verify before uploading.",
        },
        {
          question: "When should I pick 100 KB instead of 50 KB?",
          answer:
            "Always choose the highest KB limit allowed by your upload form. Marksheets, ID scans, and 800×400 px handwritten declarations stay significantly sharper at 100 KB than at 50 KB.",
        },
      ]}
    />
  );
}
