import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Resize Image to 50KB Online Free — Reduce Photo & JPG Under 50 KB",
  "Free image compressor under 50 KB: resize image, photo, or JPG to 50 KB cleanly without losing quality. Ideal 20KB to 50KB tool for SSC, PAN card, banking forms, and job portals.",
  "/resize-image-to-50kb/",
  [
    "resize image to 50kb",
    "reduce photo size to 50kb",
    "image compressor under 50kb",
    "resize jpg to 50kb",
    "compress image to 30kb",
    "compress image to 40kb",
    "photo resizer 20kb to 50kb",
  ]
);

export default function ResizeImageTo50KbPage() {
  return (
    <SeoToolPage
      routePath="/resize-image-to-50kb/"
      eyebrow="Exact 50 KB Target • PAN Card, SSC, UPSC & Job Forms"
      h1="Resize Image to 50 KB Online Free — Compress JPG Photo Under 50 KB"
      intro="Pre-set to ≤ 50 KB target compression (with 1-click chips for 20 KB, 30 KB, 40 KB, and 50 KB). Reduce JPG, PNG, or WebP size under 50 KB cleanly in seconds with zero uploads."
      appName="FormFit Resize Image to 50 KB"
      initialMode="compress"
      initialPresetId="compress-under-50kb"
      relatedHeading="Tips to Compress JPG Photos Under 50 KB Without Blur"
      faqs={[
        {
          question: "How do I resize a JPG image to between 20 KB and 50 KB?",
          answer:
            "Enter Min KB = 20 and Max KB = 50 in the settings card. FormFit searches the highest JPEG quality that satisfies ≤ 50 KB while staying above 20 KB.",
        },
      ]}
    />
  );
}
