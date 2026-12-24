# Route Inventory (`seo/ROUTES.md`)

Framework: Next.js 14.2.35 App Router (`output: "export"`, `trailingSlash: true`).
All 45 public routes are statically generated (`SSG`) at build time and listed in `public/sitemap.xml` via `scripts/gen-static-assets.mjs`.

| Pattern | Example URL | Source file | Rendering | Class | Data source | Count |
|---|---|---|---|---|---|---|
| `/` | `/` | `src/app/page.tsx` | SSG | `INDEX` | Static + `presets.ts` | 1 |
| Core photo/signature/sheet tools | `/photo-resizer/`, `/signature-resizer/`, `/sheet-workspace/`, `/compress-image/` | `src/app/<tool>/page.tsx` | SSG | `INDEX` | `src/lib/presets.ts` | 4 |
| KB-target & format converters | `/image-resizer-in-kb/`, `/reduce-image-size-in-kb/`, `/resize-image-to-20kb/` .. `200kb/`, `/bulk-image-resizer-in-kb/`, `/mb-to-kb-image-converter/`, `/jpg-png-webp-resizer-in-kb/`, `/pan-card-passport-photo-resizer-in-kb/`, `/compress-image-under-20kb-50kb/` | `src/app/<slug>/page.tsx` | SSG | `INDEX` | `src/lib/presets.ts` | 11 |
| Exam & visa hubs/presets | `/exams/`, `/ssc-photo-signature-resizer/`, `/upsc-photo-signature-resizer/`, `/nta-neet-jee-photo-resizer/`, `/ibps-gate-photo-resizer/`, `/banking-ibps-sbi-photo-resizer/`, `/hsc-ssc-board-exam-photo-resizer/`, `/rrb-railway-defence-photo-resizer/`, `/us-visa-passport-photo-resizer/`, `/uk-schengen-visa-photo-resizer/` | `src/app/<exam>/page.tsx` | SSG | `INDEX` | `src/lib/presets.ts` | 10 |
| PDF tools hub | `/pdf-tools/` | `src/app/pdf-tools/page.tsx` | SSG | `INDEX` | `src/lib/pdf/catalog.ts` | 1 |
| Convert-to-PDF tools | `/jpg-to-pdf/`, `/word-to-pdf/`, `/powerpoint-to-pdf/`, `/excel-to-pdf/`, `/html-to-pdf/` | `src/app/<tool>/page.tsx` + `PdfSeoToolPage.tsx` | SSG | `INDEX` | `src/lib/pdf/catalog.ts` | 5 |
| Convert-from-PDF tools | `/pdf-to-jpg/`, `/pdf-to-word/`, `/pdf-to-powerpoint/`, `/pdf-to-excel/`, `/pdf-to-pdfa/` | `src/app/<tool>/page.tsx` + `PdfSeoToolPage.tsx` | SSG | `INDEX` | `src/lib/pdf/catalog.ts` | 5 |
| Guides hub & articles | `/guides/`, `/guides/passport-photo-requirements/`, `/guides/signature-scan-guide/`, `/guides/compress-without-blur/` | `src/app/guides/**/page.tsx` | SSG | `INDEX` | Static TSX | 4 |
| Trust & legal pages | `/about/`, `/contact/`, `/privacy/`, `/terms/` | `src/app/<page>/page.tsx` | SSG | `INDEX` | Static TSX | 4 |
| 404 Not Found | `/404.html` / `/_not-found` | `src/app/not-found.tsx` | SSG | `NOINDEX` (`robots: noindex, follow`) | Static TSX | 1 |
| Crawl & PWA endpoints | `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/ads.txt`, `/manifest.webmanifest` | `scripts/gen-static-assets.mjs` | Static | System | Build script | 5 |
| API endpoints (AWS API Gateway) | `POST /v1/events`, `POST /v1/ai` | `infra/lambda/ingest.ts`, `infra/lambda/ai-chat.ts` | Serverless | `PRIVATE` / API | AWS Lambda | 2 |

## Environment Safety Check
- `NEXT_PUBLIC_SITE_URL` is read in `src/lib/site-url.ts` and `scripts/gen-static-assets.mjs` with fallback `https://formfit-india.amplify.app`.
- No `localhost` URLs appear in canonicals, `sitemap.xml`, `robots.txt`, or Open Graph tags.
- Staging/preview `noindex` protection is `NOT CHECKED` on live hosting (`OWNER INPUT NEEDED` to confirm preview branches are protected or `noindex`).
