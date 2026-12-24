import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const SAMPLES_DIR = path.join(PUBLIC_DIR, "samples");

const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://formfit-india.amplify.app").origin;
const SITEMAP_LASTMOD = (process.env.SITEMAP_LASTMOD?.trim() || "2026-12-24").slice(0, 10);

// Precompute CRC32 table for valid PNG chunks.
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodeRgbaPng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter type 0
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function setPixel(rgba, width, height, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const idx = (y * width + x) * 4;
  if (a === 255) {
    rgba[idx] = r;
    rgba[idx + 1] = g;
    rgba[idx + 2] = b;
    rgba[idx + 3] = 255;
    return;
  }
  const alpha = a / 255;
  const inv = 1 - alpha;
  rgba[idx] = Math.round(r * alpha + rgba[idx] * inv);
  rgba[idx + 1] = Math.round(g * alpha + rgba[idx + 1] * inv);
  rgba[idx + 2] = Math.round(b * alpha + rgba[idx + 2] * inv);
  rgba[idx + 3] = Math.min(255, rgba[idx + 3] + a);
}

function fillRect(rgba, w, h, x0, y0, rw, rh, r, g, b) {
  const minX = Math.max(0, Math.floor(x0));
  const maxX = Math.min(w, Math.ceil(x0 + rw));
  const minY = Math.max(0, Math.floor(y0));
  const maxY = Math.min(h, Math.ceil(y0 + rh));
  for (let y = minY; y < maxY; y++) {
    for (let x = minX; x < maxX; x++) {
      setPixel(rgba, w, h, x, y, r, g, b, 255);
    }
  }
}

function fillRoundedRect(rgba, w, h, x0, y0, rw, rh, rad, r, g, b) {
  for (let y = Math.max(0, Math.floor(y0)); y < Math.min(h, Math.ceil(y0 + rh)); y++) {
    for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, Math.ceil(x0 + rw)); x++) {
      const cx = Math.max(x0 + rad, Math.min(x, x0 + rw - rad));
      const cy = Math.max(y0 + rad, Math.min(y, y0 + rh - rad));
      if (Math.hypot(x - cx, y - cy) <= rad) {
        setPixel(rgba, w, h, x, y, r, g, b, 255);
      }
    }
  }
}

function fillCircle(rgba, w, h, cx, cy, radius, r, g, b) {
  const r2 = radius * radius;
  const minX = Math.max(0, Math.floor(cx - radius - 1));
  const maxX = Math.min(w - 1, Math.ceil(cx + radius + 1));
  const minY = Math.max(0, Math.floor(cy - radius - 1));
  const maxY = Math.min(h - 1, Math.ceil(cy + radius + 1));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) {
        setPixel(rgba, w, h, x, y, r, g, b, 255);
      }
    }
  }
}

function fillEllipse(rgba, w, h, cx, cy, rx, ry, r, g, b) {
  const minX = Math.max(0, Math.floor(cx - rx - 1));
  const maxX = Math.min(w - 1, Math.ceil(cx + rx + 1));
  const minY = Math.max(0, Math.floor(cy - ry - 1));
  const maxY = Math.min(h - 1, Math.ceil(cy + ry + 1));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      if (nx * nx + ny * ny <= 1) {
        setPixel(rgba, w, h, x, y, r, g, b, 255);
      }
    }
  }
}

function generateSamplePhoto() {
  const w = 400;
  const h = 460;
  const rgba = Buffer.alloc(w * h * 4);

  // Studio off-white background with realistic camera sensor micro-detail
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const grad = Math.round(240 - (y / h) * 18);
      const hash = Math.imul((x * 73856093) ^ (y * 19349663), 0x27d4eb2d) >>> 24;
      const grain = (hash % 17) - 8;
      const idx = (y * w + x) * 4;
      rgba[idx] = Math.min(255, Math.max(0, grad + grain));
      rgba[idx + 1] = Math.min(255, Math.max(0, grad + 2 + grain));
      rgba[idx + 2] = Math.min(255, Math.max(0, grad + 5 + grain));
      rgba[idx + 3] = 255;
    }
  }

  fillEllipse(rgba, w, h, 200, 445, 148, 125, 49, 46, 129);
  for (let y = 320; y < 395; y++) {
    const spread = Math.round(((y - 320) / 75) * 34);
    for (let x = 200 - spread; x <= 200 + spread; x++) {
      setPixel(rgba, w, h, x, y, 245, 245, 248, 255);
    }
  }
  fillEllipse(rgba, w, h, 200, 315, 32, 42, 189, 138, 106);
  fillEllipse(rgba, w, h, 128, 215, 12, 22, 185, 134, 102);
  fillEllipse(rgba, w, h, 272, 215, 12, 22, 185, 134, 102);
  fillEllipse(rgba, w, h, 200, 178, 82, 92, 34, 28, 26);
  fillEllipse(rgba, w, h, 200, 210, 72, 90, 206, 155, 120);
  fillEllipse(rgba, w, h, 200, 128, 74, 34, 34, 28, 26);
  fillEllipse(rgba, w, h, 162, 145, 34, 20, 34, 28, 26);
  for (let x = 156; x <= 184; x++) {
    setPixel(rgba, w, h, x, 186, 36, 28, 24);
    setPixel(rgba, w, h, x, 187, 36, 28, 24);
  }
  for (let x = 216; x <= 244; x++) {
    setPixel(rgba, w, h, x, 186, 36, 28, 24);
    setPixel(rgba, w, h, x, 187, 36, 28, 24);
  }
  fillCircle(rgba, w, h, 170, 202, 7, 250, 250, 250);
  fillCircle(rgba, w, h, 230, 202, 7, 250, 250, 250);
  fillCircle(rgba, w, h, 170, 202, 4, 32, 26, 24);
  fillCircle(rgba, w, h, 230, 202, 4, 32, 26, 24);
  for (let x = 184; x <= 216; x++) {
    const curve = Math.round(Math.pow((x - 200) / 16, 2) * 3);
    setPixel(rgba, w, h, x, 254 - curve, 145, 86, 72);
    setPixel(rgba, w, h, x, 255 - curve, 145, 86, 72);
  }

  return encodeRgbaPng(w, h, rgba);
}

function drawBrushPoint(rgba, w, h, cx, cy, radius, r, g, b) {
  const minX = Math.max(0, Math.floor(cx - radius - 1));
  const maxX = Math.min(w - 1, Math.ceil(cx + radius + 1));
  const minY = Math.max(0, Math.floor(cy - radius - 1));
  const maxY = Math.min(h - 1, Math.ceil(cy + radius + 1));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dist = Math.hypot(x - cx, y - cy);
      if (dist <= radius) {
        const idx = (y * w + x) * 4;
        const alpha = dist > radius - 1 ? Math.round((radius - dist) * 255) : 255;
        rgba[idx] = r;
        rgba[idx + 1] = g;
        rgba[idx + 2] = b;
        rgba[idx + 3] = Math.max(rgba[idx + 3], alpha);
      }
    }
  }
}

function generateSampleSignature() {
  const w = 420;
  const h = 160;
  const rgba = Buffer.alloc(w * h * 4);
  const steps = 1200;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let x, y, radius;
    if (t < 0.72) {
      const u = t / 0.72;
      x = 42 + u * 310 + Math.sin(u * Math.PI * 6) * 14;
      y = 84 - Math.sin(u * Math.PI * 5) * 34 * (1 - u * 0.35) + Math.cos(u * Math.PI * 2) * 10;
      radius = 2.6 + Math.sin(u * Math.PI * 7) * 0.7;
    } else {
      const u = (t - 0.72) / 0.28;
      x = 64 + u * 295;
      y = 124 - Math.sin(u * Math.PI) * 10;
      radius = 2.1 - u * 0.6;
    }
    drawBrushPoint(rgba, w, h, x, y, radius, 24, 34, 72);
  }
  return encodeRgbaPng(w, h, rgba);
}

function generateAppIconPng(size) {
  const rgba = Buffer.alloc(size * size * 4);
  fillRoundedRect(rgba, size, size, 0, 0, size, size, size * 0.23, 55, 48, 163);
  const pad = Math.round(size * 0.22);
  const span = size - pad * 2;
  const corner = Math.max(4, Math.round(size * 0.14));
  const stroke = Math.max(2, Math.round(size * 0.05));
  // Precision crop brackets at all 4 corners
  fillRect(rgba, size, size, pad, pad, corner, stroke, 250, 247, 242);
  fillRect(rgba, size, size, pad, pad, stroke, corner, 250, 247, 242);
  fillRect(rgba, size, size, pad + span - corner, pad, corner, stroke, 250, 247, 242);
  fillRect(rgba, size, size, pad + span - stroke, pad, stroke, corner, 250, 247, 242);
  fillRect(rgba, size, size, pad, pad + span - stroke, corner, stroke, 250, 247, 242);
  fillRect(rgba, size, size, pad, pad + span - corner, stroke, corner, 250, 247, 242);
  fillRect(rgba, size, size, pad + span - corner, pad + span - stroke, corner, stroke, 250, 247, 242);
  fillRect(rgba, size, size, pad + span - stroke, pad + span - corner, stroke, corner, 250, 247, 242);
  // Portrait silhouette
  fillCircle(rgba, size, size, size * 0.5, size * 0.43, size * 0.105, 250, 247, 242);
  fillEllipse(rgba, size, size, size * 0.5, size * 0.66, size * 0.18, size * 0.105, 250, 247, 242);
  // Orange verified accent badge on top-right corner
  fillCircle(rgba, size, size, size * 0.77, size * 0.23, size * 0.105, 250, 247, 242);
  fillCircle(rgba, size, size, size * 0.77, size * 0.23, size * 0.08, 194, 65, 12);
  return encodeRgbaPng(size, size, rgba);
}

function generateOgPng() {
  const w = 1200;
  const h = 630;
  const rgba = Buffer.alloc(w * h * 4);
  fillRect(rgba, w, h, 0, 0, w, h, 8, 13, 21);
  fillRoundedRect(rgba, w, h, 56, 56, 1088, 518, 28, 16, 25, 37);
  fillRoundedRect(rgba, w, h, 112, 118, 180, 180, 32, 37, 99, 235);
  fillCircle(rgba, w, h, 202, 190, 28, 241, 245, 252);
  fillEllipse(rgba, w, h, 202, 254, 52, 26, 241, 245, 252);
  fillRoundedRect(rgba, w, h, 112, 344, 300, 170, 18, 23, 53, 89);
  fillRoundedRect(rgba, w, h, 450, 344, 300, 170, 18, 20, 40, 62);
  fillRoundedRect(rgba, w, h, 788, 344, 300, 170, 18, 20, 58, 51);
  fillRoundedRect(rgba, w, h, 328, 140, 460, 26, 10, 241, 245, 252);
  fillRoundedRect(rgba, w, h, 328, 188, 620, 16, 8, 131, 186, 255);
  fillRoundedRect(rgba, w, h, 328, 222, 500, 16, 8, 148, 167, 191);
  fillRoundedRect(rgba, w, h, 140, 376, 150, 18, 9, 131, 186, 255);
  fillRoundedRect(rgba, w, h, 478, 376, 170, 18, 9, 241, 245, 252);
  fillRoundedRect(rgba, w, h, 816, 376, 150, 18, 9, 125, 224, 189);
  return encodeRgbaPng(w, h, rgba);
}

const SITEMAP_ROUTES = [
  { path: "/", priority: "1.0", changefreq: "weekly", title: "FormFit India Home — Photo, Signature & KB Resizer" },
  { path: "/photo-resizer/", priority: "0.9", changefreq: "weekly", title: "Photo Resizer in Pixels & CM" },
  { path: "/sheet-workspace/", priority: "0.9", changefreq: "weekly", title: "16:9 Photo & Signature Sheet Maker" },
  { path: "/signature-resizer/", priority: "0.9", changefreq: "weekly", title: "Signature Resizer & Background Cleanup" },
  { path: "/compress-image/", priority: "0.9", changefreq: "weekly", title: "Compress Image to Exact KB" },
  { path: "/image-resizer-in-kb/", priority: "0.95", changefreq: "weekly", title: "Image Resizer in KB (10–200 KB)" },
  { path: "/reduce-image-size-in-kb/", priority: "0.95", changefreq: "weekly", title: "Reduce Image Size in KB" },
  { path: "/resize-image-to-20kb/", priority: "0.9", changefreq: "weekly", title: "Resize Image to 20 KB" },
  { path: "/resize-image-to-50kb/", priority: "0.9", changefreq: "weekly", title: "Resize Image to 50 KB" },
  { path: "/resize-image-to-100kb/", priority: "0.9", changefreq: "weekly", title: "Resize Image to 100 KB" },
  { path: "/resize-image-to-200kb/", priority: "0.9", changefreq: "weekly", title: "Resize Image to 200 KB" },
  { path: "/bulk-image-resizer-in-kb/", priority: "0.9", changefreq: "weekly", title: "Bulk Multi-Image Resizer in KB" },
  { path: "/mb-to-kb-image-converter/", priority: "0.9", changefreq: "weekly", title: "MB to KB Image Converter" },
  { path: "/jpg-png-webp-resizer-in-kb/", priority: "0.9", changefreq: "weekly", title: "JPG, PNG & WebP Image Compressor" },
  { path: "/pan-card-passport-photo-resizer-in-kb/", priority: "0.9", changefreq: "weekly", title: "PAN Card & Passport Photo Resizer" },
  { path: "/exams/", priority: "0.9", changefreq: "weekly", title: "All Competitive Exams & Visa Preset Directory" },
  { path: "/hsc-ssc-board-exam-photo-resizer/", priority: "0.9", changefreq: "weekly", title: "HSC / SSC Board & CET Photo Resizer" },
  { path: "/rrb-railway-defence-photo-resizer/", priority: "0.9", changefreq: "weekly", title: "Railway RRB & Defence Photo Resizer" },
  { path: "/banking-ibps-sbi-photo-resizer/", priority: "0.9", changefreq: "weekly", title: "Banking IBPS & SBI 4-in-1 Photo Resizer" },
  { path: "/ssc-photo-signature-resizer/", priority: "0.9", changefreq: "weekly", title: "SSC CGL / CHSL Photo & Signature Resizer" },
  { path: "/upsc-photo-signature-resizer/", priority: "0.9", changefreq: "weekly", title: "UPSC OTR Photo & Signature Resizer" },
  { path: "/nta-neet-jee-photo-resizer/", priority: "0.9", changefreq: "weekly", title: "NTA NEET & JEE Photo & Signature Resizer" },
  { path: "/ibps-gate-photo-resizer/", priority: "0.9", changefreq: "weekly", title: "IBPS & GATE Photo Resizer" },
  { path: "/us-visa-passport-photo-resizer/", priority: "0.9", changefreq: "weekly", title: "US Visa DS-160 600x600 Photo Resizer" },
  { path: "/uk-schengen-visa-photo-resizer/", priority: "0.9", changefreq: "weekly", title: "UK & Schengen 35x45 mm Visa Photo Resizer" },
  { path: "/compress-image-under-20kb-50kb/", priority: "0.9", changefreq: "weekly", title: "Compress Images Under 20 KB or 50 KB" },
  { path: "/pdf-tools/", priority: "0.95", changefreq: "weekly", title: "PDF Converter Tools — Convert to & from PDF" },
  { path: "/jpg-to-pdf/", priority: "0.9", changefreq: "weekly", title: "JPG to PDF Converter" },
  { path: "/word-to-pdf/", priority: "0.9", changefreq: "weekly", title: "Word to PDF Converter (DOCX)" },
  { path: "/powerpoint-to-pdf/", priority: "0.9", changefreq: "weekly", title: "PowerPoint to PDF Converter (PPTX)" },
  { path: "/excel-to-pdf/", priority: "0.9", changefreq: "weekly", title: "Excel to PDF Converter (XLSX / CSV)" },
  { path: "/html-to-pdf/", priority: "0.9", changefreq: "weekly", title: "HTML to PDF Converter" },
  { path: "/pdf-to-jpg/", priority: "0.9", changefreq: "weekly", title: "PDF to JPG Converter (High DPI & ZIP)" },
  { path: "/pdf-to-word/", priority: "0.9", changefreq: "weekly", title: "PDF to Word Converter (DOCX)" },
  { path: "/pdf-to-powerpoint/", priority: "0.9", changefreq: "weekly", title: "PDF to PowerPoint Converter (PPTX)" },
  { path: "/pdf-to-excel/", priority: "0.9", changefreq: "weekly", title: "PDF to Excel Converter (XLSX / CSV)" },
  { path: "/pdf-to-pdfa/", priority: "0.9", changefreq: "weekly", title: "PDF to PDF/A-2b Converter" },
  { path: "/guides/", priority: "0.8", changefreq: "monthly", title: "Photo & Signature Preparation Guides" },
  { path: "/guides/passport-photo-requirements/", priority: "0.8", changefreq: "monthly", title: "Passport & Exam Photo Framing Guide" },
  { path: "/guides/signature-scan-guide/", priority: "0.8", changefreq: "monthly", title: "Clean Signature Scan & JPEG Flatten Guide" },
  { path: "/guides/compress-without-blur/", priority: "0.8", changefreq: "monthly", title: "Compress Images to 20–50 KB Without Blur" },
  { path: "/about/", priority: "0.5", changefreq: "monthly", title: "About FormFit India" },
  { path: "/contact/", priority: "0.5", changefreq: "monthly", title: "Contact & Preset Corrections" },
  { path: "/privacy/", priority: "0.5", changefreq: "monthly", title: "Privacy Policy" },
  { path: "/terms/", priority: "0.5", changefreq: "monthly", title: "Terms of Use" },
];

function writeSitemap() {
  const items = SITEMAP_ROUTES.map(
    (r) => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${SITEMAP_LASTMOD}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  ).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</urlset>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), xml, "utf8");
}

function writeRobotsAdsAndIndexNow() {
  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "robots.txt"), robots, "utf8");

  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || "";
  const adsTxt = publisherId
    ? `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`
    : `# FormFit India ads.txt — configure NEXT_PUBLIC_ADSENSE_PUB_ID before monetization\n`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "ads.txt"), adsTxt, "utf8");

  const indexNowKey = (process.env.NEXT_PUBLIC_INDEXNOW_KEY || "").trim();
  if (indexNowKey && /^[a-zA-Z0-9-]{8,128}$/.test(indexNowKey)) {
    fs.writeFileSync(path.join(PUBLIC_DIR, `${indexNowKey}.txt`), `${indexNowKey}\n`, "utf8");
  }
}

function writeLlmsTxt() {
  const lines = [
    "# FormFit India",
    "",
    "> Free, privacy-first in-browser photo resizer, signature flattener, exact-KB image compressor, and 10-tool PDF converter suite (JPG/Word/PowerPoint/Excel/HTML to PDF and PDF to JPG/Word/PowerPoint/Excel/PDF/A) for Indian competitive exams (SSC, UPSC, NTA NEET/JEE, IBPS, SBI, GATE, RRB, HSC/SSC boards), PAN/Passport forms, and global visas (US DS-160, UK, Schengen). 100% local browser processing with zero server uploads and zero watermarks.",
    "",
    `Canonical Origin: ${SITE_URL}/`,
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
    "## Core Tools & Pages",
    ...SITEMAP_ROUTES.map((r) => `- [${r.title}](${SITE_URL}${r.path})`),
    "",
  ];
  fs.writeFileSync(path.join(PUBLIC_DIR, "llms.txt"), lines.join("\n"), "utf8");
}

function writeManifest() {
  const manifest = {
    name: "FormFit India",
    short_name: "FormFit",
    lang: "en-IN",
    dir: "ltr",
    description:
      "Free in-browser photo, signature, exact-KB image resizer, and 10-tool PDF converter suite for Indian exams and forms.",
    start_url: "/",
    display: "standalone",
    background_color: "#080D15",
    theme_color: "#2563EB",
    categories: ["utilities", "productivity", "photo"],
    shortcuts: [
      {
        name: "Photo Resizer",
        short_name: "Photo",
        url: "/photo-resizer/",
      },
      {
        name: "Signature Resizer",
        short_name: "Signature",
        url: "/signature-resizer/",
      },
      {
        name: "Compress to KB",
        short_name: "Compress",
        url: "/compress-image/",
      },
      {
        name: "PDF Converter Tools",
        short_name: "PDF Tools",
        url: "/pdf-tools/",
      },
    ],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
  fs.writeFileSync(
    path.join(PUBLIC_DIR, "manifest.webmanifest"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  );
}

function writeIcons() {
  const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="15" fill="#3730A3"/>
  <path d="M14 23V16a2 2 0 0 1 2-2h7M41 14h7a2 2 0 0 1 2 2v7M50 41v7a2 2 0 0 1-2 2h-7M23 50h-7a2 2 0 0 1-2-2v-7" stroke="#FAF7F2" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="32" cy="27" r="6.5" fill="#FAF7F2"/>
  <path d="M21.5 43c2.2-5.4 6-8 10.5-8s8.3 2.6 10.5 8" stroke="#FAF7F2" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="49" cy="15" r="6.5" fill="#C2410C" stroke="#FAF7F2" stroke-width="2"/>
</svg>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "favicon.svg"), faviconSvg, "utf8");
  fs.writeFileSync(path.join(PUBLIC_DIR, "icon-192.png"), generateAppIconPng(192));
  fs.writeFileSync(path.join(PUBLIC_DIR, "icon-512.png"), generateAppIconPng(512));
  fs.writeFileSync(path.join(PUBLIC_DIR, "apple-touch-icon.png"), generateAppIconPng(180));
  fs.writeFileSync(path.join(PUBLIC_DIR, "og-image.png"), generateOgPng());
}

function copyPdfJsAssets() {
  const srcDir = path.join(ROOT, "node_modules", "pdfjs-dist", "build");
  const dstDir = path.join(PUBLIC_DIR, "pdfjs");
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const name of ["pdf.min.mjs", "pdf.worker.min.mjs"]) {
    const src = path.join(srcDir, name);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(dstDir, name));
    }
  }
}

function main() {
  fs.mkdirSync(SAMPLES_DIR, { recursive: true });
  fs.writeFileSync(path.join(SAMPLES_DIR, "sample-photo.png"), generateSamplePhoto());
  fs.writeFileSync(path.join(SAMPLES_DIR, "sample-signature.png"), generateSampleSignature());
  copyPdfJsAssets();
  writeSitemap();
  writeRobotsAdsAndIndexNow();
  writeLlmsTxt();
  writeManifest();
  writeIcons();
  console.log(
    "Generated static assets in public/: samples, pdfjs worker, sitemap.xml (with lastmod), robots.txt, ads.txt, llms.txt, manifest.webmanifest, PNG & SVG icons."
  );
}

main();
