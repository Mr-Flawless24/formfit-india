import { SeoToolPage } from "@/components/SeoToolPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Reduce Image Size in KB",
  "Reduce photo and document size in KB online without server uploads. Set exact KB limits from 10 KB to 500 KB, inspect 1:1 pixels, and download free.",
  "/reduce-image-size-in-kb/",
  [
    "reduce image size in kb",
    "decrease photo size in kb",
    "compress image in kb online",
    "shrink jpg size in kb",
    "image kb reducer free",
  ]
);

export default function ReduceImageSizeInKbPage() {
  return (
    <SeoToolPage
      routePath="/reduce-image-size-in-kb/"
      eyebrow="Exact KB Reducer • Zero Uploads • No Watermark"
      h1="Reduce Image Size in KB Online Free — Exact KB Photo Reducer"
      intro="Shrink large smartphone photos, scans, and ID documents to an exact KB ceiling directly in your browser. Balance pixel dimensions and binary-search JPEG/WebP quality while checking 100% Pixel Inspect before downloading."
      appName="FormFit Reduce Image Size in KB"
      initialMode="compress"
      initialPresetId="compress-under-50kb"
      relatedHeading="How to Reduce an Image Size in KB Without Losing Readability"
      howToSteps={[
        "Drop or select your JPG, JPEG, PNG, or WebP photo from your phone or computer — processing runs locally in your browser.",
        "Enter your target Max KB ceiling (such as 20 KB, 50 KB, 100 KB, or 200 KB) and trim excess pixel width if the source photo is multi-megapixel.",
        "Toggle 100% Pixel Inspect to check facial clarity or text legibility, then download your verified file with zero watermarks.",
      ]}
      specHeading="Common KB Ceilings Across Indian Portals"
      specRows={[
        { useCase: "Signatures & Thumb Impressions", dimensions: "140×60 to 240×240 px", kbRange: "10–20 KB", format: "JPEG" },
        { useCase: "SSC / IBPS / RRB Passport Photos", dimensions: "200×230 px (3.5×4.5 cm)", kbRange: "20–50 KB", format: "JPEG" },
        { useCase: "State Boards, CET & Scholarships", dimensions: "200×230 to 400×500 px", kbRange: "20–100 KB", format: "JPEG" },
        { useCase: "NTA NEET / JEE / GATE & ID Scans", dimensions: "480×640 to 1000×1000 px", kbRange: "50–200 KB", format: "JPEG" },
      ]}
      tips={[
        {
          title: "Resize Pixels Before Crushing Quality",
          body: "Reducing a 4000×3000 px camera photo to 600–800 px wide first cuts file weight by over 85% while keeping sharp edges at high JPEG quality.",
        },
        {
          title: "Use JPEG for Photos, PNG Only When Required",
          body: "Lossless PNG files resist small KB targets. Unless a portal explicitly asks for PNG transparency, JPEG delivers far cleaner faces under 50 KB.",
        },
        {
          title: "Respect Minimum KB Floors",
          body: "Portals like UPSC and SSC reject files that are too small (under 20 KB). Check the live KB badge to confirm your file sits safely inside both Min and Max bounds.",
        },
      ]}
      faqs={[
        {
          question: "How do I reduce a 5 MB phone photo to under 50 KB cleanly?",
          answer:
            "Set the output pixel dimensions to what your form actually needs (for example 200×230 px or 400×500 px), pick JPEG, and set Max KB to 50. FormFit runs binary-search quality tuning so you get the highest sharpness that stays below 50 KB.",
        },
        {
          question: "Does reducing image size in KB remove EXIF metadata?",
          answer:
            "Yes. Re-encoding through HTML5 Canvas applies your camera's upright EXIF orientation and strips unnecessary EXIF metadata overhead, saving extra kilobytes and protecting your location privacy.",
        },
        {
          question: "Why does my PNG file stay larger than my target KB?",
          answer:
            "PNG uses lossless compression, which does not have a continuous quality slider like JPEG or WebP. To hit strict KB caps like 20 KB or 50 KB, switch the output format to JPEG or reduce the pixel dimensions.",
        },
        {
          question: "Are my personal photos or IDs uploaded to a server?",
          answer:
            "Never. Every resize, crop, and KB compression pass runs 100% locally inside your browser memory with zero uploads and no account required.",
        },
      ]}
    />
  );
}
