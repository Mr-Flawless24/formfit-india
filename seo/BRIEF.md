# SEO brief

- **Domain:** `OWNER INPUT NEEDED` — Code defaults to `https://formfit-india.amplify.app` (`src/lib/site-url.ts`), while `Organization.contactPoint.email` uses `support@formfitindia.in` and `infra/lib/formfit-stack.ts` uses `alerts@formfitindia.in`. Confirm preferred production canonical domain (www vs non-www) and set `NEXT_PUBLIC_SITE_URL` in CI/Amplify.
- **Purpose:** Free, privacy-first, 100% in-browser photo resizer, signature flattener, exact-KB image compressor, and 10-tool PDF converter suite for Indian competitive exams, government forms, visas, and everyday document conversion.
- **Primary conversion:** Tool completion / file download (with optional AdSense monetization when `NEXT_PUBLIC_ADSENSE_PUB_ID` is configured).
- **Audience:** Indian exam applicants (SSC, UPSC, NTA NEET/JEE, IBPS, SBI, GATE, RRB, HSC/SSC boards), PAN/Passport/visa applicants, students, and office users needing local PDF conversion without server uploads.
- **Markets and languages:** India (`en-IN`, `areaServed: "IN"`), plus global English visa/PDF users (`en_US`, `en_GB`).
- **Competitors:** `OWNER INPUT NEEDED` (inferred category peers: ilovepdf, smallpdf, imresizer, pi7, simpleimageresizer — confirm top 3 real competitors).
- **Priority pages:** Home (`/`), `/photo-resizer/`, `/signature-resizer/`, `/image-resizer-in-kb/`, `/compress-image/`, `/exams/`, `/pdf-tools/`, and the 10 individual PDF converters (`/jpg-to-pdf/` through `/pdf-to-pdfa/`).
- **Seed queries:** `HYPOTHESIS` (no Search Console data shared yet) — `ssc photo signature resizer`, `upsc photo resizer`, `resize image to 20kb`, `resize image to 50kb`, `jpg to pdf free no upload`, `pdf to word converter browser`, `pdf to pdfa converter`.
- **History (moves, drops, penalties):** `OWNER INPUT NEEDED`.
- **Data access:** `OWNER INPUT NEEDED` (Google Search Console, Bing Webmaster Tools, Analytics/CloudWatch RUM).
- **Constraints:** Static export (`output: "export"`, `trailingSlash: true`) on AWS S3 + CloudFront / Amplify Hosting; zero server-side file uploads; no URL changes without owner approval.
- **Open questions:**
  1. Confirm the live canonical domain (`formfitindia.in` vs `formfit-india.amplify.app`, www vs non-www).
  2. Confirm whether AI training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`) should remain allowed or be restricted in `robots.txt`.
  3. Share Google Search Console and Bing Webmaster Tools access or CSV exports for real query/impression data.
  4. Rotate the previously exposed `MILIONSEEK_API_KEY` and set it securely via environment/secrets.
