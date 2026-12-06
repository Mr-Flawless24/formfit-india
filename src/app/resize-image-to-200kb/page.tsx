import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Resize Image to 200KB & 150KB Online Free — High Detail Compressor",
  "Resize image to 200 KB or compress image to 150 KB without losing quality. Ideal for US Visa (240 KB), NTA NEET/JEE postcards, certificates, and high-res documents.",
  "/resize-image-to-200kb/",
  [
    "resize image to 200kb",
    "compress image to 150kb",
    "compress image in kb without losing quality",
    "custom kb image compressor",
  ]
);

export default function ResizeImageTo200KbPage() {
  return (
    <SeoToolPage
      routePath="/resize-image-to-200kb/"
      eyebrow="150 KB & 200 KB High-Detail Compression"
      h1="Resize Image to 200 KB or 150 KB Online Free — High Clarity"
      intro="Pre-set to ≤ 200 KB JPEG (with 1-click 150 KB target chip) for full-detail ID scans, resumes, certificates, visas, and high-resolution photographs."
      appName="FormFit Resize Image to 200 KB"
      initialMode="compress"
      initialPresetId="compress-under-200kb"
      relatedHeading="How to Compress High-Resolution Images to 150 KB–200 KB"
      faqs={[
        {
          question: "How do I hit 150 KB instead of 200 KB?",
          answer:
            "Click the 150 KB Quick Max chip (or type 150 in Max KB) and download immediately—zero re-uploads required.",
        },
      ]}
    />
  );
}
