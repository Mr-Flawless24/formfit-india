import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Reduce Image Size In KB — Online Image Resizer in KB, Pixels & CM Free",
  "Reduce image size in KB cleanly without losing quality. Decrease JPG, JPEG, PNG, and WebP picture size to 10 KB, 20 KB, 30 KB, 40 KB, 50 KB, 100 KB, 150 KB, or 200 KB free online with pixels & cm control.",
  "/reduce-image-size-in-kb/",
  [
    "reduce image size in kb",
    "image resizer in kb",
    "resize image in kb",
    "decrease image size in kb",
    "image size reducer in kb",
    "make image smaller in kb",
    "photo resizer in kb",
    "image kb converter",
    "image resizer in kb and pixels",
    "resize image in kb and cm",
  ]
);

export default function ReduceImageSizeInKbPage() {
  return (
    <SeoToolPage
      routePath="/reduce-image-size-in-kb/"
      eyebrow="Exact KB Reducer • Pixels & CM @ DPI • Zero Uploads"
      h1="Reduce Image Size in KB Online Free — Exact KB, Pixels & DPI"
      intro="Decrease any photo or picture file size from MB to your exact KB limit (10 KB, 20 KB, 30 KB, 40 KB, 50 KB, 100 KB, 150 KB, 200 KB, or custom KB) without blur or watermarks."
      appName="FormFit Reduce Image Size in KB"
      initialMode="compress"
      initialPresetId="compress-under-50kb"
      relatedHeading="How to Reduce Image Size in KB Without Losing Quality"
      faqs={[
        {
          question: "How do I decrease image size in KB online without losing clarity?",
          answer:
            "Upload your JPG, PNG, or WebP picture, choose a target such as 20 KB, 50 KB, or 100 KB (or toggle cm @ DPI for exact physical dimensions), enable Auto Enhance Clarity if needed, and download directly from your browser.",
        },
        {
          question: "Can I resize image in KB and cm / DPI at the same time?",
          answer:
            "Yes. Toggle 'cm @ DPI' above Width/Height in the settings panel to set passport or form sizes like 3.5 × 4.5 cm or 3.5 × 2.5 cm at 200 or 300 DPI while enforcing an exact Max KB limit.",
        },
      ]}
    />
  );
}
