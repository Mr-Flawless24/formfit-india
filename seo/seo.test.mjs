import test from "node:test";
import assert from "node:assert/strict";

const base = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

// One real URL per indexable route template across the application
const TEMPLATE_PAGES = [
  "/",
  "/photo-resizer/",
  "/image-resizer-in-kb/",
  "/exams/",
  "/ssc-photo-signature-resizer/",
  "/pdf-tools/",
  "/jpg-to-pdf/",
  "/pdf-to-pdfa/",
  "/guides/",
  "/guides/passport-photo-requirements/",
  "/about/",
];

const PDF_PAGES = ["/pdf-tools/", "/jpg-to-pdf/", "/pdf-to-pdfa/"];

for (const path of TEMPLATE_PAGES) {
  test(`SEO basics: ${path}`, async () => {
    const res = await fetch(base + path);
    const html = await res.text();
    assert.equal(res.status, 200, `Expected 200 for ${path}`);
    assert.match(html, /<html[^>]+lang="en-IN"/i, `Missing lang="en-IN" on ${path}`);
    assert.match(html, /<title>[^<]+<\/title>/, `Missing <title> on ${path}`);
    assert.match(html, /<meta[^>]+name="description"[^>]+content="[^"]+"/i, `Missing meta description on ${path}`);
    assert.match(html, /<link[^>]+rel="canonical"[^>]+href="https?:\/\/[^"]+"/i, `Missing absolute canonical on ${path}`);
    assert.match(html, /<h1[\s>]/i, `Missing <h1> on ${path}`);
    assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i, `Unexpected noindex on ${path}`);
    assert.doesNotMatch(html, /OWNER INPUT NEEDED|lorem ipsum/i, `Placeholder text leaked on ${path}`);

    // Validate every JSON-LD block parses cleanly
    const ldMatches = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.ok(ldMatches.length > 0, `Expected at least one JSON-LD block on ${path}`);
    for (const m of ldMatches) {
      assert.doesNotThrow(() => JSON.parse(m[1]), `Invalid JSON-LD on ${path}`);
    }
  });
}

for (const path of PDF_PAGES) {
  test(`PDF social alt metadata matches tool category: ${path}`, async () => {
    const res = await fetch(base + path);
    const html = await res.text();
    assert.match(html, /In-Browser PDF Converter Tool/, `Expected PDF-specific og:image:alt on ${path}`);
    assert.doesNotMatch(html, /In-Browser Photo, Signature &amp; KB Tool/, `Stale photo alt on ${path}`);
  });
}

test("robots.txt, sitemap.xml, and llms.txt are served with 200", async () => {
  const [robots, sitemap, llms] = await Promise.all([
    fetch(`${base}/robots.txt`),
    fetch(`${base}/sitemap.xml`),
    fetch(`${base}/llms.txt`),
  ]);
  assert.equal(robots.status, 200);
  const robotsTxt = await robots.text();
  assert.match(robotsTxt, /Sitemap:\s+https?:\/\/.+\/sitemap\.xml/);

  assert.equal(sitemap.status, 200);
  const sitemapXml = await sitemap.text();
  assert.match(sitemapXml, /<urlset/);
  assert.match(sitemapXml, /\/pdf-tools\//);

  assert.equal(llms.status, 200);
  const llmsTxt = await llms.text();
  assert.match(llmsTxt, /PDF converter/i);
});

test("unknown URL returns a real 404", async () => {
  const res = await fetch(`${base}/definitely-not-a-page-seo-check`);
  assert.equal(res.status, 404);
});
