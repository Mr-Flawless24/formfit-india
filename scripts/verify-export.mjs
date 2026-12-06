import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "out");

function decodeHtml(value) {
  return value.replace(/&(?:amp|quot|apos|lt|gt|#39|#x[0-9a-f]+|#\d+);/gi, (entity) => {
    const named = { "&amp;": "&", "&quot;": '"', "&apos;": "'", "&lt;": "<", "&gt;": ">", "&#39;": "'" };
    if (named[entity.toLowerCase()]) return named[entity.toLowerCase()];
    return String.fromCodePoint(parseInt(entity.slice(entity[2].toLowerCase() === "x" ? 3 : 2, -1), entity[2].toLowerCase() === "x" ? 16 : 10));
  });
}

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
  if (!urls.length || new Set(urls).size !== urls.length) throw new Error("SEO: sitemap is empty or contains duplicate URLs");
  const origin = new URL(urls[0]).origin;
  const graph = new Map();
  const pagePaths = new Set(urls.map((url) => new URL(url).pathname));
  const robots = fs.readFileSync(path.join(OUT_DIR, "robots.txt"), "utf8");
  if (!robots.includes(`Sitemap: ${origin}/sitemap.xml`)) throw new Error("SEO: robots.txt does not declare this site's sitemap");
  const titles = new Set();
  for (const url of urls) {
    const parsedUrl = new URL(url);
    const pathname = parsedUrl.pathname;
    if (parsedUrl.origin !== origin || parsedUrl.search || parsedUrl.hash || !pathname.endsWith("/")) throw new Error(`SEO: noncanonical sitemap URL ${url}`);
    const html = fs.readFileSync(path.join(OUT_DIR, pathname, "index.html"), "utf8");
    const requireMatch = (pattern, label) => {
      const match = html.match(pattern);
      if (!match) throw new Error(`SEO: ${label} missing on ${pathname}`);
      return match[1];
    };
    const canonical = requireMatch(/<link rel="canonical" href="([^"]+)"/, "canonical");
    if (canonical !== url) throw new Error(`SEO: canonical disagrees with sitemap on ${pathname}: ${canonical}`);
    const title = decodeHtml(requireMatch(/<title>([^<]+)<\/title>/, "title"));
    if (title.length > 60) throw new Error(`SEO: title exceeds our 60-character editorial budget on ${pathname}: ${title.length}`);
    if (titles.has(title)) throw new Error(`SEO: duplicate title on ${pathname}`);
    titles.add(title);
    const description = decodeHtml(requireMatch(/<meta name="description" content="([^"]+)"/, "description"));
    if (description.length > 155) throw new Error(`SEO: description exceeds our 155-character editorial budget on ${pathname}: ${description.length}`);
    if (/<meta\s+name="(?:robots|googlebot)"\s+content="[^"]*\bnoindex\b/i.test(html)) throw new Error(`SEO: noindexed page in sitemap: ${pathname}`);
    const socialUrl = requireMatch(/<meta property="og:url" content="([^"]+)"/, "Open Graph URL");
    if (socialUrl !== url) throw new Error(`SEO: incorrect social URL on ${pathname}`);
    if ((html.match(/<h1(?:\s|>)/g) || []).length !== 1) throw new Error(`SEO: expected one H1 on ${pathname}`);
    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(match[1]);
    const links = new Set();
    for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const destination = new URL(decodeHtml(match[1]), url);
      if (destination.origin !== origin) continue;
      const target = decodeURIComponent(destination.pathname);
      const file = path.resolve(OUT_DIR, `.${target}`, path.extname(target) ? "" : "index.html");
      if (!file.startsWith(`${OUT_DIR}${path.sep}`) || !fs.existsSync(file)) throw new Error(`SEO: broken internal link on ${pathname}: ${target}`);
      const pagePath = target.endsWith("/") ? target : `${target}/`;
      if (pagePaths.has(pagePath)) links.add(pagePath);
    }
    graph.set(pathname, links);
  }
  const depths = new Map([["/", 0]]);
  const queue = ["/"];
  for (const current of queue) {
    for (const next of graph.get(current) || []) {
      if (!depths.has(next)) { depths.set(next, depths.get(current) + 1); queue.push(next); }
    }
  }
  const unreachable = [...pagePaths].filter((page) => !depths.has(page));
  if (unreachable.length) throw new Error(`SEO: sitemap pages unreachable from homepage links: ${unreachable.join(", ")}`);
  if (!indexHtml.includes('"@type":"WebSite"') || !indexHtml.includes('"alternateName":["Form Fit"')) {
    throw new Error("SEO: homepage site name and brand aliases are missing");
  }
  console.log(`Verified SEO for ${urls.length} sitemap URLs: unique titles, canonical/OG agreement, descriptions, H1s, and valid JSON-LD.`);
  console.log(`Verified internal links and crawl reachability: ${depths.size} pages, maximum ${Math.max(...depths.values())} clicks from home. Title/description budgets are editorial checks, not Google ranking thresholds.`);
}

main();
