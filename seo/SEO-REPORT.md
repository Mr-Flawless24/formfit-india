# SEO & PDF Engineering Report (`seo/SEO-REPORT.md`)

## Summary
- **PDF Converter Suite Audit & Optimization:** Found and fixed 7 concrete bugs across `converters.ts`, `ooxml.ts`, and `PdfConverterApp.tsx` — including static bundling of `pdf-lib`/`jszip`/`xlsx` (505 kB First Load JS on all 10 PDF routes), invalid `PDFName` serialization in PDF/A-2b `OutputIntent`, column-dropping `Math.min` bug in Excel-to-PDF, long-token overflow in `wrapText`, unsorted X-axis cells in PDF-to-Excel, missing OOXML namespaces/drawing tags in scanned DOCX exports, naive dark-background detection in PPTX-to-PDF, regex-only HTML sanitization in print preview, and Blob URL memory leaks.
- **Technical SEO Audit & Fixes:** Crawled all 45 indexable routes locally before and after changes. Fixed a P0 hardcoded API key fallback in 3 files (`A-001`), reduced First Load JS by **69.3%** on all 10 PDF pages (`A-002`), added 301 redirects for `/index.html` and `*/index.html` in CloudFront (`A-003`), fixed `llms.txt` cache headers and wired `NEXT_PUBLIC_INDEXNOW_KEY` in GitHub Actions (`A-004`), corrected PDF social image alt text (`A-005`), surfaced the PDF suite in `llms.txt`, `manifest.webmanifest`, and 404 (`A-006`), and added an automated 16-test SEO regression suite (`A-007`).
- **Owner Actions Needed:** Confirm canonical live domain (`formfit-india.amplify.app` vs `formfitindia.in`), rotate the removed `MILIONSEEK_API_KEY`, verify Search Console & Bing Webmaster Tools, and run post-deploy checks.

## Changes
| Finding ID | Files | Commit |
|---|---|---|
| PDF-01..07, A-002 | `src/lib/pdf/converters.ts`, `src/lib/pdf/ooxml.ts`, `src/components/pdf/PdfConverterApp.tsx`, `src/lib/__tests__/pdf-tools.test.ts` | `af7fec9` |
| A-001, A-003 | `infra/lib/formfit-stack.ts`, `infra/lambda/ai-chat.ts`, `scripts/ai-dev-proxy.mjs` | `66d3b65` |
| A-004 | `.github/workflows/deploy.yml` | `700f900` |
| A-005 | `src/lib/seo.ts` | `91d9232` |
| A-006 | `scripts/gen-static-assets.mjs`, `src/app/not-found.tsx` | `cd06b18` |
| A-007 | `seo/seo.test.mjs`, `package.json` | `4612f2b` |

## Before and After (Same Environment & Commands)
| Check | Baseline (`f9393c3`) | Verified (`4612f2b`) |
|---|---|---|
| Unit tests (`npm run test`) | 9 files, 48 passed | 9 files, **51 passed** (new PDF regression tests) |
| Typecheck & Lint (`tsc --noEmit`, `next lint`) | Pass (0 errors) | Pass (0 errors) |
| First Load JS on all 10 PDF routes (`next build`) | **505 kB** | **155 kB** (−350 kB / −69.3%) |
| `scripts/verify-export.mjs` | 45 sitemap URLs verified | 45 sitemap URLs verified |
| `seo/audit.py` (`localhost:3010`, limit 300) | 45 pages checked, `limit_reached: false`, 0 P0/P1/P2 | 45 pages checked, `limit_reached: false`, 0 P0/P1/P2 |
| `npm run test:seo` (`seo/seo.test.mjs`) | Not present | **16 / 16 passed** |
| Hardcoded `MILIONSEEK_API_KEY` literals | 3 files | **0 files** |

## Not Verified
- Live production domain (`https://formfit-india.amplify.app` or `https://formfitindia.in`) HTTP status, TLS certificate, HSTS, CloudFront 301 redirects for `/index.html`, and live `robots.txt` / `sitemap.xml` (no live production deployment performed).
- Real-user Core Web Vitals (CrUX / Search Console field data) and mobile Lighthouse lab run (Chromium headless not invoked directly in sandbox).
- Google Search Console indexing coverage, Bing Webmaster Tools / IndexNow submission response, and live `cdk synth` / AWS deployment.

## Open Items
- Confirm canonical domain and set `NEXT_PUBLIC_SITE_URL` in GitHub Actions / Amplify (`OWNER INPUT NEEDED`).
- Rotate `MILIONSEEK_API_KEY` and configure it in Lambda environment / secrets (`OWNER INPUT NEEDED`).
- Confirm AI training crawler policy (`GPTBot`, `ClaudeBot`, `Google-Extended`) (`OWNER INPUT NEEDED`).

## Next Review Date
- **Post-deploy verification:** Immediately after merging `seo/optimization` and deploying.
- **First 28-day SEO review:** 2027-01-21 (4 weeks post-deploy).
- **Quarterly full audit:** 2027-03-24.
