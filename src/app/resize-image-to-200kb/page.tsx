import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Resize Image to 200 KB",
  "Set a 200 KB ceiling for a photo or scan. Keep required text readable, compare output quality, and use a custom limit if your portal asks for less.",
  "/resize-image-to-200kb/",
  [
    "resize image to 200kb",
    "compress image to 150kb",
    "compress image in kb with adjustable quality",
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
        {
          question: "Which uploads typically allow up to 200 KB?",
          answer:
            "NTA NEET/JEE postcard and passport photos (10–200 KB), GATE/JAM portraits (10–200 KB), and full-page certificates or ID scans commonly use a 200 KB ceiling. Verify your active notice before uploading.",
        },
      ]}
    />
  );
}
