import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Resize Image to 50 KB",
  "Resize passport and exam photos to 50 KB (20–50 KB) online free in your browser. Adjust dimensions, inspect 1:1 clarity, and download with zero uploads.",
  "/resize-image-to-50kb/",
  [
    "resize image to 50kb",
    "reduce photo size to 50kb",
    "compress image to 50kb",
    "20kb to 50kb photo resizer",
    "passport photo 50kb online",
  ]
);

export default function ResizeImageTo50KbPage() {
  return (
    <SeoToolPage
      routePath="/resize-image-to-50kb/"
      eyebrow="20–50 KB Standard • SSC, IBPS, PAN & Passport Photos"
      h1="Resize Image to 50 KB Online Free — Compress Photo to 20–50 KB"
      intro="Pre-configured to ≤ 50 KB JPEG output. Prepare passport photos, SSC/IBPS/RRB exam portraits, left thumb impressions, and NSDL/UTIITSL PAN card photos locally with live quality preview."
      appName="FormFit Resize Image to 50 KB"
      initialMode="compress"
      initialPresetId="compress-under-50kb"
      relatedHeading="How to Resize a Photo to Under 50 KB Without Blur"
      howToSteps={[
        "Select or drop your portrait or document photo (JPG, PNG, or WebP) directly into the browser editor.",
        "Keep Max KB at 50 KB (or set a 20–50 KB band) and choose the portal's pixel size such as 200×230 px or 213×213 px.",
        "Inspect eyes, edges, and background cleanliness in 100% Pixel Inspect, then download your verified JPEG.",
      ]}
      specHeading="Indian Exams & Forms Using a 50 KB Limit"
      specRows={[
        { useCase: "SSC CGL / CHSL / GD / MTS Photo", dimensions: "200×230 px (3.5×4.5 cm)", kbRange: "20–50 KB", format: "JPEG" },
        { useCase: "IBPS PO / Clerk & SBI Photo", dimensions: "200×230 px", kbRange: "20–50 KB", format: "JPEG" },
        { useCase: "IBPS Left Thumb Impression", dimensions: "240×240 px", kbRange: "20–50 KB", format: "JPEG" },
        { useCase: "NSDL / UTIITSL PAN Card Photo", dimensions: "213×213 px (2.5×3.5 cm)", kbRange: "20–50 KB", format: "JPEG" },
      ]}
      tips={[
        {
          title: "Sweet Spot for Passport Photos",
          body: "At 200×230 px or 300×360 px, a 35–48 KB JPEG retains 85–95% visual quality—giving you studio sharpness without hitting the 50 KB ceiling.",
        },
        {
          title: "Plain Light Backgrounds Save KB",
          body: "Busy curtains or textured walls force JPEG to spend bytes on background noise. Standing in front of a plain light wall keeps facial detail sharper under 50 KB.",
        },
        {
          title: "Check 20 KB Minimums Too",
          body: "Most 50 KB portals also enforce a 20 KB floor. FormFit displays the exact output byte count before download so you never upload an under-sized file.",
        },
      ]}
      faqs={[
        {
          question: "How do I resize a photo to between 20 KB and 50 KB for SSC or IBPS?",
          answer:
            "Set Width to 200 px and Height to 230 px (or choose the SSC/IBPS preset), set Format to JPEG, and keep Max KB at 50 KB. FormFit targets the highest JPEG quality inside the 20–50 KB window.",
        },
        {
          question: "Can I resize a PAN card photo to 50 KB at 200 DPI?",
          answer:
            "Yes. Use 213×213 px (or cm @ 200 DPI) with Max KB set to 50 KB in JPEG format. Always double-check the active NSDL or UTIITSL form instructions before uploading.",
        },
        {
          question: "Will resizing to 50 KB add a watermark or require login?",
          answer:
            "No. FormFit India is completely free, requires no sign-up, adds zero watermarks, and keeps your photo strictly on your own device.",
        },
        {
          question: "Why did my 50 KB image fail validation on a government portal?",
          answer:
            "Portals check three things separately: exact pixel dimensions (or aspect ratio), file format (.jpg/.jpeg rather than .png or .webp), and file size in KB. Verify all three match your active notification.",
        },
      ]}
    />
  );
}
