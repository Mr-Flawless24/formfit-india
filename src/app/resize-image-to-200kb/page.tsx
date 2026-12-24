import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Resize Image to 200 KB",
  "Resize NEET, JEE, GATE, UPSC photos and document scans to 200 KB online free. Local browser compression with live quality preview and zero watermarks.",
  "/resize-image-to-200kb/",
  [
    "resize image to 200kb",
    "compress image to 200kb",
    "reduce photo size to 200kb",
    "neet photo 200kb resizer",
    "document scan under 200kb",
  ]
);

export default function ResizeImageTo200KbPage() {
  return (
    <SeoToolPage
      routePath="/resize-image-to-200kb/"
      eyebrow="200 KB Target • NTA NEET, JEE, GATE & ID Document Scans"
      h1="Resize Image to 200 KB Online Free — Compress Photo & Scan to 200 KB"
      intro="Pre-configured to ≤ 200 KB JPEG output. Prepare NTA NEET/JEE passport and postcard photos (10–200 KB), GATE/JAM portraits, UPSC uploads, and clear A4 document scans completely in your browser."
      appName="FormFit Resize Image to 200 KB"
      initialMode="compress"
      initialPresetId="compress-under-200kb"
      relatedHeading="How to Resize a Photo or Document to 200 KB Without Blur"
      howToSteps={[
        "Upload your portrait, postcard photo, or document scan (JPG, PNG, or WebP) directly from your device.",
        "Keep Max KB at 200 KB and enter the required pixel dimensions (for example 480×640 px for GATE or 1000×1400 px for readable document scans).",
        "Verify clarity with 100% Pixel Inspect and download your watermark-free ≤ 200 KB file locally.",
      ]}
      specHeading="Portals & Exams Allowing Up to 200 KB"
      specRows={[
        { useCase: "NTA NEET UG / JEE Main / CUET Photo", dimensions: "200×230 to 413×531 px", kbRange: "10–200 KB", format: "JPEG" },
        { useCase: "NEET Postcard Size Photo (4×6 in)", dimensions: "600×900 to 1200×1800 px", kbRange: "10–200 KB", format: "JPEG" },
        { useCase: "GATE / JAM Photograph", dimensions: "480×640 px", kbRange: "10–200 KB", format: "JPEG" },
        { useCase: "Aadhaar / Category Certificate Scan", dimensions: "1000×1400 px", kbRange: "50–200 KB", format: "JPEG" },
      ]}
      tips={[
        {
          title: "Use the Full 200 KB Headroom",
          body: "When a portal allows 10–200 KB (like NTA NEET or GATE), aiming near 120–190 KB preserves crisp facial detail and legible text far better than over-compressing to 25 KB.",
        },
        {
          title: "Great for 4×6 Postcard Photos",
          body: "NEET requires a 4×6 inch postcard photo under 200 KB. Set a 2:3 aspect ratio (e.g. 800×1200 px) so the face stays sharp well under 200 KB.",
        },
        {
          title: "Keep Document Text Crisp",
          body: "For certificates and ID proofs, shoot in bright even light, crop tightly to the page edges, and set Max KB to 200 KB in JPEG.",
        },
      ]}
      faqs={[
        {
          question: "How do I resize a NEET postcard photo (4×6 inch) to under 200 KB?",
          answer:
            "Set dimensions to 800×1200 px (or 600×900 px for a 4:6 ratio), choose JPEG, and keep Max KB at 200 KB. FormFit binary-searches the highest quality that fits cleanly below 200 KB.",
        },
        {
          question: "Can I compress a GATE 480×640 px photo under 200 KB?",
          answer:
            "Yes. A 480×640 px portrait JPEG typically encodes between 60 KB and 180 KB at high quality, comfortably inside GATE's 10–200 KB specification.",
        },
        {
          question: "Why is my 12 MP phone photo still sharp when compressed to 200 KB?",
          answer:
            "FormFit combines smart pixel resizing with 10-step binary-search JPEG quality tuning so no bytes are wasted on invisible ultra-high-resolution camera noise.",
        },
        {
          question: "Does FormFit upload my Aadhaar, marksheet, or exam photo to a server?",
          answer:
            "No. All image resizing and compression happens locally inside your browser with zero server uploads and zero watermarks.",
        },
      ]}
    />
  );
}
