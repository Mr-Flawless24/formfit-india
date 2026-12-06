import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Resize Image to 20KB Online Free — Reduce Photo & Signature Size to 20 KB",
  "Resize image to 20 KB or reduce photo and signature size under 20 KB cleanly in-browser. Ideal 20KB to 50KB photo resizer & 10KB–20KB signature converter for SSC, UPSC, PAN card & online forms.",
  "/resize-image-to-20kb/",
  [
    "resize image to 20kb",
    "reduce photo size to 20kb",
    "resize signature to 20kb",
    "photo resizer 20kb to 50kb",
    "compress image to 10kb",
  ]
);

export default function ResizeImageTo20KbPage() {
  return (
    <SeoToolPage
      routePath="/resize-image-to-20kb/"
      eyebrow="Strict 20 KB Target • Signatures, Thumbs & Compact Photos"
      h1="Resize Image to 20 KB Online Free — Reduce Photo & Signature to 20 KB"
      intro="Pre-configured to ≤ 20 KB JPEG compression. Shrink signatures, thumb impressions, or small passport photos cleanly under 20 KB (or 10 KB) with live 100% Pixel Inspect verification."
      appName="FormFit Resize Image to 20 KB"
      initialMode="compress"
      initialPresetId="compress-under-20kb"
      relatedHeading="How to Reduce a Photo or Signature to 20 KB Cleanly"
      faqs={[
        {
          question: "Why do photos turn blurry at 20 KB and how do I prevent it?",
          answer:
            "Large pixel counts (e.g. 2000×2000 px) cannot compress nicely under 20 KB without artifacts. Setting exact form pixels (200×230 px for photos or 140×60 px for signatures) keeps every detail sharp inside 10–20 KB.",
        },
        {
          question: "Can I compress a signature to 10 KB–20 KB with clean ink?",
          answer:
            "Yes. Switch Mode to Signature or keep Format on JPEG with white background cleaning enabled to remove grey paper shadows and shrink under 20 KB cleanly.",
        },
      ]}
    />
  );
}
