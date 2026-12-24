import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Resize Image to 20 KB",
  "Resize signatures, thumb impressions, or compact photos to 20 KB online free. Crop extra paper, verify 1:1 sharpness, and download with zero uploads.",
  "/resize-image-to-20kb/",
  [
    "resize image to 20kb",
    "reduce photo size to 20kb",
    "resize signature to 20kb",
    "compress image under 20kb",
    "10kb to 20kb image resizer",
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
      howToSteps={[
        "Upload your signature scan, thumb impression, or compact passport photo from your phone or computer.",
        "Crop out extra blank margins and set compact portal dimensions (such as 140×60 px for signatures or 200×230 px for small photos) with Max KB set to 20.",
        "Verify stroke sharpness using 100% Pixel Inspect and download your verified ≤ 20 KB JPEG locally.",
      ]}
      specHeading="Portals Requiring ≤ 20 KB Uploads"
      specRows={[
        { useCase: "SSC CGL / CHSL / MTS Signature", dimensions: "140×60 px (4×2 cm)", kbRange: "10–20 KB", format: "JPEG" },
        { useCase: "IBPS / SBI Bank Signature", dimensions: "140×60 px", kbRange: "10–20 KB", format: "JPEG" },
        { useCase: "RRB Railway Signature", dimensions: "140×60 px", kbRange: "10–20 KB", format: "JPEG" },
        { useCase: "Compact PAN / State Portal Photo", dimensions: "213×213 px", kbRange: "10–20 KB", format: "JPEG" },
      ]}
      tips={[
        {
          title: "Crop Tightly Around Ink",
          body: "Extra shadowed paper around a signature wastes kilobytes. Tight cropping lets JPEG spend all 20 KB on crisp pen strokes.",
        },
        {
          title: "Whiten Grey Phone Shadows",
          body: "Switch to Signature mode and enable paper cleanup so uneven grey phone lighting becomes pure white, compressing dramatically smaller.",
        },
        {
          title: "Avoid Oversized Pixel Grids",
          body: "Trying to cram a 2000 px wide image into 20 KB causes blocky artifacts. Match the exact pixel box required by your form first.",
        },
      ]}
      faqs={[
        {
          question: "Why do photos turn blurry at 20 KB and how do I prevent it?",
          answer:
            "Large pixel counts (e.g. 2000×2000 px) cannot compress nicely under 20 KB without artifacts. Using only the pixel dimensions required by your form keeps detail sharp, though you should always inspect faces and fine strokes at 100% zoom.",
        },
        {
          question: "Can I compress a signature to 10 KB–20 KB with clean ink?",
          answer:
            "Yes. Switch Mode to Signature or keep Format on JPEG with white background cleaning enabled to remove grey paper shadows and fit comfortably between 10 KB and 20 KB.",
        },
        {
          question: "What if my 140×60 px signature compresses below 10 KB?",
          answer:
            "Very clean black-and-white signatures at 140×60 px can naturally be 4–8 KB even at 95% JPEG quality. If your portal enforces a 10 KB minimum, slightly increase pixel dimensions (if allowed) or use the largest permitted box.",
        },
        {
          question: "Will converting a transparent PNG signature to 20 KB JPEG turn it black?",
          answer:
            "Not on FormFit India. Transparent pixels are automatically flattened onto a solid #FFFFFF white canvas before JPEG encoding so black ink stays crisp and legible.",
        },
      ]}
    />
  );
}
