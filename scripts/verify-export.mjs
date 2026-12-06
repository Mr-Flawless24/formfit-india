import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "out");

const REQUIRED_FILES = [
  "index.html",
  "photo-resizer/index.html",
  "sheet-workspace/index.html",
  "signature-resizer/index.html",
  "compress-image/index.html",
  "image-resizer-in-kb/index.html",
  "reduce-image-size-in-kb/index.html",
  "resize-image-to-20kb/index.html",
  "resize-image-to-50kb/index.html",
  "resize-image-to-100kb/index.html",
  "resize-image-to-200kb/index.html",
  "bulk-image-resizer-in-kb/index.html",
  "mb-to-kb-image-converter/index.html",
  "jpg-png-webp-resizer-in-kb/index.html",
  "pan-card-passport-photo-resizer-in-kb/index.html",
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

  // Check the emitted HTML, not just the metadata configuration.
  const sitemap = fs.readFileSync(path.join(OUT_DIR, "sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const titles = new Set();
  for (const url of urls) {
    const pathname = new URL(url).pathname;
    const html = fs.readFileSync(path.join(OUT_DIR, pathname, "index.html"), "utf8");
    const requireMatch = (pattern, label) => {
      const match = html.match(pattern);
      if (!match) throw new Error(`SEO: ${label} missing on ${pathname}`);
      return match[1];
    };
    const canonical = requireMatch(/<link rel="canonical" href="([^"]+)"/, "canonical");
    if (canonical !== url) throw new Error(`SEO: canonical disagrees with sitemap on ${pathname}: ${canonical}`);
    const title = requireMatch(/<title>([^<]+)<\/title>/, "title");
    if (titles.has(title)) throw new Error(`SEO: duplicate title on ${pathname}`);
    titles.add(title);
    requireMatch(/<meta name="description" content="([^"]+)"/, "description");
    const socialUrl = requireMatch(/<meta property="og:url" content="([^"]+)"/, "Open Graph URL");
    if (socialUrl !== url) throw new Error(`SEO: incorrect social URL on ${pathname}`);
    if ((html.match(/<h1(?:\s|>)/g) || []).length !== 1) throw new Error(`SEO: expected one H1 on ${pathname}`);
    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(match[1]);
  }
  if (!indexHtml.includes('"@type":"WebSite"') || !indexHtml.includes('"alternateName":["Form Fit"')) {
    throw new Error("SEO: homepage site name and brand aliases are missing");
  }
  console.log(`Verified SEO for ${urls.length} sitemap URLs: unique titles, canonical/OG agreement, descriptions, H1s, and valid JSON-LD.`);
}

main();
