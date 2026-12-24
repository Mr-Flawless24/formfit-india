# SEO Monitoring Cadence (`seo/MONITORING.md`)

- **Next scheduled review:** 2027-01-21 (28 days post-deploy)
- **Next quarterly full audit:** 2027-03-24

## Weekly Checks
- Check GitHub Actions deploy status, CloudWatch 4xx/5xx error spikes, and unexpected 404 URLs.
- Review Google Search Console for security issues, manual actions, and indexing drops.
- Run `npm run test` and `BASE_URL=https://<LIVE_DOMAIN> npm run test:seo` after releases.

## Monthly Checks (28-day comparison)
- Compare impressions, clicks, CTR, and average position in Google Search Console and Bing Webmaster Tools across the 3 core clusters: Photo/Signature tools, KB/Exam presets, and the 10-tool PDF suite.
- Act on signals:
  - High impressions + low CTR → refine `<title>` and `<meta description>` in `src/lib/pdf/catalog.ts` or page metadata.
  - Positions 4–20 → deepen practical examples, exam-specific checklists, and internal links between related tools.
  - "Crawled, currently not indexed" → check for overlapping intent across similar KB-target pages (`/resize-image-to-50kb/` vs `/compress-image-under-20kb-50kb/`).
- Check Core Web Vitals field data (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1) in Search Console / CloudWatch RUM, especially on mobile for the 10 PDF routes.

## Quarterly Checks
- Re-run the full `seo/audit.py` crawl and update `seo/ROUTES.md`, `seo/SEO-AUDIT.md`, and the keyword map using real Search Console query data.
- Re-verify Indian exam photo/signature specifications (SSC, UPSC, NTA, IBPS, SBI, RRB, GATE, visas) so content stays accurate and current.
- Review Google Search Central and Bing Webmaster documentation for structured data or crawler policy updates.
