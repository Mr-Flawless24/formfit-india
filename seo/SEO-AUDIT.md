# SEO Audit (`seo/SEO-AUDIT.md`)

## 1. Audit Findings Table

| ID | Severity | URL or file | Problem | Evidence | Root cause | Fix | Status |
|---|---|---|---|---|---|---|---|
| A-001 | P0 | `infra/lib/formfit-stack.ts`, `infra/lambda/ai-chat.ts`, `scripts/ai-dev-proxy.mjs` | Hardcoded `MILIONSEEK_API_KEY` secret fallback committed in source code (security / Hard Rule #8 violation) | Verified literal key string in 3 files via `grep` | Fallback string left in CDK stack, Lambda handler, and dev proxy | Removed hardcoded fallback (default `""`); owner must rotate key and inject via secrets/env | `VERIFIED` (code removed; key rotation `OWNER INPUT NEEDED`) |
| A-002 | P1 | All 10 PDF routes (`/jpg-to-pdf/` .. `/pdf-to-pdfa/`) | Heavy First Load JS (**505 kB**) hurting mobile LCP/INP compared to 124–138 kB on other routes | `next build` baseline route manifest | Static top-level imports of `pdf-lib`, `jszip`, and `xlsx` in `src/lib/pdf/converters.ts` and `src/lib/pdf/ooxml.ts` | Converted all three libraries to cached dynamic `import()` loaders loaded only on user conversion | `VERIFIED` (First Load JS dropped from **505 kB → 155 kB**, −69.3%) |
| A-003 | P1 | `infra/lib/formfit-stack.ts` (`StaticPathRewriteFn`) | `/index.html` and `*/index.html` served with `200 OK` instead of 301-redirecting to canonical `/` or `*/` | Inspected CloudFront Function code lines 59–77 | `uri.includes(".")` bypassed redirect for `.html` index paths | Added explicit 301 redirects for `/index.html` → `/` and `*/index.html` → `*/` | `FIXED` (live CloudFront deploy `NOT CHECKED`) |
| A-004 | P1 | `.github/workflows/deploy.yml` | `llms.txt` synced with `max-age=31536000,immutable`; `NEXT_PUBLIC_INDEXNOW_KEY` not passed to `npm run build` | Inspected workflow lines 27–50 | `llms.txt` missing from 300s `must-revalidate` sync and immutable exclude list; IndexNow env var omitted | Excluded metadata files from immutable sync, added `llms.txt` to 300s sync, wired `NEXT_PUBLIC_INDEXNOW_KEY` | `FIXED` (CI deploy `NOT CHECKED`) |
| A-005 | P2 | `src/lib/seo.ts` (all 11 PDF routes) | `og:image:alt` and `twitter:image:alt` on PDF routes claimed `"In-Browser Photo, Signature & KB Tool"` | Baseline HTML inspection of `out/pdf-tools/index.html` and 10 PDF tool pages | Hardcoded photo-tool alt suffix in `pageMetadata()` | Added optional `imageAlt` param and route-aware `"In-Browser PDF Converter Tool"` default | `VERIFIED` (via `npm run test:seo`) |
| A-006 | P2 | `scripts/gen-static-assets.mjs`, `src/app/not-found.tsx` | `llms.txt` intro, `manifest.webmanifest` description/shortcuts, and 404 recovery page omitted the new 10-tool PDF suite | Inspected `writeLlmsTxt`, `writeManifest`, and `not-found.tsx` | Static discovery assets not updated when PDF suite was added | Updated `llms.txt` intro, `manifest.webmanifest` description + shortcut, and added `/pdf-tools/` button on 404 | `VERIFIED` (via build + `npm run test:seo`) |
| A-007 | P2 | `seo/seo.test.mjs`, `package.json` | No automated HTTP regression test verifying templates, JSON-LD, crawl files, and 404 behavior | Checked `package.json` scripts | Missing template-level HTTP SEO test | Added `seo/seo.test.mjs` and `npm run test:seo` (16/16 passing) | `VERIFIED` |
| A-008 | INFO | 30 pages emitting `FAQPage` JSON-LD | `FAQPage` rich results are restricted by Google for most commercial sites (Section 8.1) | Inspected `faqJsonLd()` usage across templates | Existing markup mirrors visible page FAQs accurately | Kept intact (valid, truthful, no spam); documented honestly — no rich-result eligibility assumed | `ACCEPTED` |

## 2. Section 5 Checklist Summary

- **5.1 Crawling:** C-01 `PASS`, C-02 `PASS`, C-03 `NOT CHECKED` (live CDN), C-04 `PASS`, C-05 `PASS`, C-06 `N/A`, C-07 `PASS`, C-08 `PASS` (all HTML files well under 2 MB), C-09 `NOT CHECKED` (live monitoring).
- **5.2 Indexing:** I-01 `PASS`, I-02 `PASS`, I-03 `PASS`, I-04 `PASS` (verified 404 on unknown URL), I-05 `N/A`, I-06 `PASS`, I-07 `N/A` (no user accounts).
- **5.3 URLs, Redirects & Canonicals:** U-01 `NOT CHECKED` (live DNS/HTTPS), U-02 `PASS` (trailing slash enforced + `index.html` 301 fixed in CDK), U-03 `PASS` (local crawl), U-04 `PASS` (301 in CloudFront Function), U-05 `PASS` (45/45 self-canonical), U-06 `PASS`, U-07 `PASS`, U-08 `PASS` (static self-canonical ignores query params), U-09 `N/A`, U-10 `PASS`.
- **5.4 Titles & Snippets:** T-01..T-07 `PASS` (all 45 titles and meta descriptions unique, verified by `verify-export.mjs` and `seo/audit.py`).
- **5.5 Headings, Content & Links:** H-01..H-09 `PASS` (45/45 pages reachable within 1 click from home, zero orphans, zero broken links), H-10 `N/A`.
- **5.6 Images & Video:** M-01 `PASS`, M-02 `PASS` (0 images without `alt`), M-03 `PASS`, M-04 `PASS`, M-05 `PASS`, M-06 `N/A`, M-07 `N/A`.
- **5.7 Appearance & Sharing:** S-01 `PASS` (after A-005), S-02 `PASS` (`1200x630` `/og-image.png`), S-03 `PASS`, S-04 `PASS` (`192x192`, `512x512`, SVG favicon), S-05 `PASS`, S-06 `PASS`, S-07 `PASS`.
- **5.8 Mobile & Accessibility:** X-01..X-05 `PASS`, X-06 `NOT CHECKED` (visual contrast audit in live browser), X-07 `PASS`.
- **5.9 Security & Trust:** R-01 `NOT CHECKED` (live TLS cert; HSTS + HTTPS redirect configured in CDK), R-02 `PASS` (after A-001), R-03 `PASS`, R-04 `PASS` (`/about/`, `/contact/`, `/privacy/`, `/terms/`), R-05 `PASS`, R-06 `PASS`, R-07 `N/A`.

## 3. Initial Keyword Map (`HYPOTHESIS` — awaiting Search Console data)

| Query group | Intent | Target URL | Status | Evidence | Priority |
|---|---|---|---|---|---|
| `photo resizer india`, `exam photo signature resizer` | Transactional | `/` | Live | `HYPOTHESIS` | High |
| `resize image to 20kb` / `50kb` / `100kb` / `200kb` | Transactional | `/resize-image-to-20kb/` .. `/resize-image-to-200kb/` | Live | `HYPOTHESIS` | High |
| `ssc photo signature resizer`, `upsc photo resizer`, `neet photo resizer` | Transactional | `/ssc-photo-signature-resizer/`, `/upsc-photo-signature-resizer/`, `/nta-neet-jee-photo-resizer/` | Live | `HYPOTHESIS` | High |
| `jpg to pdf free no upload`, `word to pdf browser`, `excel to pdf` | Transactional | `/jpg-to-pdf/`, `/word-to-pdf/`, `/excel-to-pdf/` | Live | `HYPOTHESIS` | High |
| `pdf to word browser`, `pdf to jpg high dpi`, `pdf to pdfa converter` | Transactional | `/pdf-to-word/`, `/pdf-to-jpg/`, `/pdf-to-pdfa/` | Live | `HYPOTHESIS` | High |
| `passport photo requirements india`, `compress image without blur` | Informational | `/guides/passport-photo-requirements/`, `/guides/compress-without-blur/` | Live | `HYPOTHESIS` | Medium |
