# Owner To-Do (`seo/OWNER-TODO.md`)

1. **Rotate `MILIONSEEK_API_KEY` immediately** (it was previously committed in source code) and configure the new key via AWS Lambda environment / GitHub Secrets / `.env.local` — never commit it to Git.
2. **Confirm the canonical production domain (`OWNER INPUT NEEDED`):** Decide between `https://formfitindia.in` and `https://formfit-india.amplify.app` (www vs non-www), set `NEXT_PUBLIC_SITE_URL` in GitHub Actions repository variables and Amplify, and enforce a single-hop 301 redirect from alternate hostnames.
3. **Verify the domain in Google Search Console** and submit `${SITE_URL}/sitemap.xml`.
4. **Inspect key URLs in Search Console URL Inspection** (`/`, `/photo-resizer/`, `/pdf-tools/`, `/jpg-to-pdf/`, `/pdf-to-word/`, `/pdf-to-pdfa/`) and request indexing after deploying.
5. **Check Search Console → Settings → Search generative AI** to confirm the site is not excluded unless intended.
6. **Set up Bing Webmaster Tools** and configure `NEXT_PUBLIC_INDEXNOW_KEY` in GitHub Actions variables so `scripts/gen-static-assets.mjs` generates the verification key file and `npm run seo:indexnow` can notify Bing/Yandex on updates.
7. **Connect analytics & conversion tracking** (confirm CloudWatch RUM / `/v1/events` endpoint and define key conversion events like completed downloads).
8. **Decide AI crawler policy (`OWNER INPUT NEEDED`):** Confirm whether `GPTBot`, `ClaudeBot`, and `Google-Extended` should remain allowed in `public/robots.txt` or be disallowed.
9. **Run post-deploy checks:** After merging `seo/optimization` and deploying, test live `curl -sI` on `/`, `/index.html` (expect 301 → `/`), `/pdf-tools/index.html` (expect 301 → `/pdf-tools/`), `/robots.txt`, `/sitemap.xml`, `/llms.txt`, and `/nonexistent-check` (expect 404). Also run mobile Lighthouse on `/`, `/photo-resizer/`, and `/jpg-to-pdf/`.
10. **Run `npm run test:seo` in CI** (optional follow-up): Start `npx serve out -l 3010` in `.github/workflows/deploy.yml` after `npm run build` and run `BASE_URL=http://localhost:3010 npm run test:seo` before syncing to S3.
