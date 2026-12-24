import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Resize Image to 100 KB",
  "Resize photos, handwritten declarations, and marksheet scans to 100 KB online free. Local browser compression with live 1:1 preview and zero watermarks.",
  "/resize-image-to-100kb/",
  [
    "resize image to 100kb",
    "compress image to 100kb",
    "reduce photo size to 100kb",
    "50kb to 100kb image resizer",
    "handwritten declaration 100kb",
  ]
);

export default function ResizeImageTo100KbPage() {
  return (
    <SeoToolPage
      routePath="/resize-image-to-100kb/"
      eyebrow="100 KB Target • Declarations, Board Exams & Certificates"
      h1="Resize Image to 100 KB Online Free — Photo & Document Compressor"
      intro="Pre-configured to ≤ 100 KB JPEG output. Fit IBPS handwritten declarations (50–100 KB), HSC/SSC board photos, scholarship portraits, and scanned certificates under 100 KB while keeping text sharp."
      appName="FormFit Resize Image to 100 KB"
      initialMode="compress"
      initialPresetId="compress-under-100kb"
      relatedHeading="How to Compress a Photo or Document Under 100 KB Clearly"
      howToSteps={[
        "Drop your photo, handwritten declaration, or scanned document (JPG, PNG, or WebP) into the workspace.",
        "Keep Max KB at 100 KB and set dimensions suited to your upload (such as 800×400 px for IBPS declarations or 400×500 px for portraits).",
        "Open 100% Pixel Inspect to confirm every handwritten word or facial feature is readable, then download locally.",
      ]}
      specHeading="Common 100 KB Portal Requirements"
      specRows={[
        { useCase: "IBPS / SBI Handwritten Declaration", dimensions: "800×400 px", kbRange: "50–100 KB", format: "JPEG" },
        { useCase: "HSC / SSC Board & MHT-CET Photo", dimensions: "200×230 to 350×450 px", kbRange: "10–100 KB", format: "JPEG" },
        { useCase: "State Scholarship & College Forms", dimensions: "300×400 to 600×800 px", kbRange: "20–100 KB", format: "JPEG" },
        { useCase: "Web Product / Profile Avatars", dimensions: "800×800 px", kbRange: "≤ 100 KB", format: "JPEG / WebP" },
      ]}
      tips={[
        {
          title: "Ideal for Handwritten Declarations",
          body: "IBPS and SBI handwritten declarations require 800×400 px at 50–100 KB. Keeping the width at 800 px preserves every letter cleanly inside 100 KB.",
        },
        {
          title: "Use WebP for Websites & Blogs",
          body: "If you are compressing blog or e-commerce images under 100 KB rather than government forms, switch Format to WebP for 25–35% sharper detail at the same byte count.",
        },
        {
          title: "Check Contrast on Scanned Text",
          body: "Before compressing a document scan to 100 KB, crop out desk borders so the encoder dedicates all kilobytes to the document text.",
        },
      ]}
      faqs={[
        {
          question: "How do I compress an IBPS handwritten declaration to 50–100 KB?",
          answer:
            "Set dimensions to 800×400 px, choose JPEG format, and set Max KB to 100 KB. Inspect the text at 100% zoom to confirm every word is crisp and above the 50 KB minimum.",
        },
        {
          question: "Can I reduce a 3 MB scanned certificate to under 100 KB?",
          answer:
            "Yes. Resize the longest edge to roughly 900–1200 px and set Max KB to 100 KB in JPEG format. Always check small serial numbers and dates in 100% Pixel Inspect.",
        },
        {
          question: "Does FormFit compress images to 100 KB on mobile phones?",
          answer:
            "Yes. The entire compression engine runs inside Chrome, Safari, or Edge on Android and iOS without uploading your files to any cloud server.",
        },
        {
          question: "What if my portal needs 50 KB or 200 KB instead of 100 KB?",
          answer:
            "You can type any custom Max KB directly into the workspace or jump to our dedicated 50 KB and 200 KB presets below.",
        },
      ]}
    />
  );
}
