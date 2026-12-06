import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "out");

const REQUIRED_FILES = [
  "index.html",
  "photo-resizer/index.html",
  "sheet-workspace/index.html",
  "signature-resizer/index.html",
  "compress-image/index.html",
  "exams/index.html",
  "hsc-ssc-board-exam-photo-resizer/index.html",
  "rrb-railway-defence-photo-resizer/index.html",
  "banking-ibps-sbi-photo-resizer/index.html",
  "ssc-photo-signature-resizer/index.html",
  "upsc-photo-signature-resizer/index.html",
  "nta-neet-jee-photo-resizer/index.html",
  "ibps-gate-photo-resizer/index.html",
  "us-visa-passport-photo-resizer/index.html",
  "uk-schengen-visa-photo-resizer/index.html",
  "compress-image-under-20kb-50kb/index.html",
  "guides/index.html",
  "guides/passport-photo-requirements/index.html",
  "guides/signature-scan-guide/index.html",
  "guides/compress-without-blur/index.html",
  "about/index.html",
  "contact/index.html",
  "privacy/index.html",
  "terms/index.html",
  "404.html",
  "sitemap.xml",
  "robots.txt",
  "ads.txt",
  "manifest.webmanifest",
  "favicon.svg",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "og-image.png",
  "samples/sample-photo.png",
  "samples/sample-signature.png",
];

function main() {
  if (!fs.existsSync(OUT_DIR)) {
    console.error("ERROR: out/ directory does not exist after next build.");
    process.exit(1);
  }

  const missing = REQUIRED_FILES.filter((rel) => !fs.existsSync(path.join(OUT_DIR, rel)));
  if (missing.length > 0) {
    console.error("ERROR: Missing expected static export files:");
    for (const m of missing) console.error("  -", m);
    process.exit(1);
  }

  const indexHtml = fs.readFileSync(path.join(OUT_DIR, "index.html"), "utf8");
  if (!indexHtml.includes("FormFit India")) {
    console.error("ERROR: out/index.html does not contain expected FormFit India branding.");
    process.exit(1);
  }

  console.log(`Verified static export (${REQUIRED_FILES.length} required artifacts present in out/).`);
}

main();
