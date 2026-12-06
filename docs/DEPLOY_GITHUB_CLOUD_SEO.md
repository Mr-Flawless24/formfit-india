# Deploy to GitHub (`Mr-Flawless24`), Cloud (AWS Mumbai), and Google SEO

## Current production setup and search indexing

The active site uses AWS Amplify connected to `Mr-Flawless24/formfit-india`, branch
`main`. The S3/CDK instructions below describe an alternative infrastructure setup;
do not deploy a second stack just to release SEO or frontend changes.

- Production origin: `https://formfit-india.amplify.app` (verified December 6, 2026).
- Set Amplify `NEXT_PUBLIC_SITE_URL` to this origin, or to a verified custom domain
  after migrating. It must not contain a path, query, or credentials.
- Google verification: `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- Bing verification: `NEXT_PUBLIC_BING_SITE_VERIFICATION`.
- Verification variables are public verification tokens, not API keys. Rebuild the
  frontend after changing them so their meta tags appear in the exported HTML.
- Submit `https://formfit-india.amplify.app/sitemap.xml` in Google Search Console and
  Bing Webmaster Tools after ownership verification. Inspect the homepage and key
  tool URLs, and request indexing where available. A code push does not submit them.
- Check that Google-selected canonicals match this origin, that URLs are indexed,
  and that the hosting platform returns HTTP 404 for nonexistent pages instead of
  rewriting all unknown URLs to the homepage with HTTP 200.
- Track queries such as `FormFit India`, `Form Fit photo resizer`, `signature resizer`,
  and `compress image under 50 KB` in Search Console. Use observed impressions and
  click-through rates to guide improvements rather than repeating keywords.
- No ranking, indexing date, or rich result is guaranteed. Earn relevant links and
  maintain helpful, accurate content; do not buy links or fabricate reviews.

Every `npm run build` now validates emitted canonical URLs against the sitemap,
unique titles, descriptions, Open Graph URLs, H1 counts, and JSON-LD syntax.
Sitemap `lastmod` values are omitted rather than claiming every page changed on every build.

## 1. Push Code to GitHub (`https://github.com/Mr-Flawless24`)

1. On GitHub, create a new empty repository under your account, e.g. **`formfit-india`** (do **not** initialize it with a README or `.gitignore`, since this workspace already has them).
2. From `d:\applicationBEAST`, commit and push to `main`:

```powershell
git branch -M main
git add .
git commit -m "feat: initial production-ready FormFit India release"
git remote add origin https://github.com/Mr-Flawless24/formfit-india.git
git push -u origin main
```

> If you name the repository something other than `formfit-india`, pass `-c githubRepo="Mr-Flawless24/<your-repo-name>"` when deploying CDK in Step 2.

---

## 2. Deploy Cloud Infrastructure (`ap-south-1` Mumbai)

Prerequisites on your machine or CloudShell: **AWS CLI** configured (`aws configure`) and **CDK CLI** (`npx cdk` inside `infra/`).

```powershell
cd infra
npm install
npx cdk bootstrap aws://<YOUR_AWS_ACCOUNT_ID>/ap-south-1

# Option A: Launch immediately on CloudFront HTTPS URL (*.cloudfront.net)
npx cdk deploy -c githubRepo="Mr-Flawless24/formfit-india" -c alertEmail="your-email@example.com"

# Option B: Launch with your custom domain + us-east-1 ACM SSL certificate
npx cdk deploy `
  -c githubRepo="Mr-Flawless24/formfit-india" `
  -c alertEmail="your-email@example.com" `
  -c domainName="formfitindia.in" `
  -c certificateArn="arn:aws:acm:us-east-1:<ACCOUNT_ID>:certificate/<CERT_ID>"
```

Copy the printed stack outputs:
- `SiteBucketName`
- `DistributionId`
- `CloudFrontUrl` (or your custom domain)
- `AnalyticsEndpoint`
- `GitHubDeployRoleArn`

---

## 3. Enable Automatic GitHub Actions Deployments (OIDC)

In GitHub → **Settings → Environments → create `production`** (or **Settings → Secrets and variables → Actions → Variables**), add these **Variables** (no static AWS keys required):

| Variable | Value |
| :--- | :--- |
| `AWS_DEPLOY_ROLE_ARN` | `GitHubDeployRoleArn` output |
| `SITE_BUCKET_NAME` | `SiteBucketName` output |
| `CLOUDFRONT_DISTRIBUTION_ID` | `DistributionId` output |
| `NEXT_PUBLIC_SITE_URL` | `https://<your-domain-or-cloudfront-domain>` |
| `NEXT_PUBLIC_ANALYTICS_ENDPOINT` | `AnalyticsEndpoint` output |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console token (from Step 4) |

Then run **Actions → Deploy Production (OIDC) → Run workflow** (or push to `main`) so your built `out/` site syncs to S3 with your live `NEXT_PUBLIC_SITE_URL` baked into `sitemap.xml`, `robots.txt`, canonical links, and JSON-LD.

---

## 4. Google Search Console & SEO Launch Checklist

1. **Match `NEXT_PUBLIC_SITE_URL`**: Ensure `NEXT_PUBLIC_SITE_URL` matches the exact live HTTPS URL (without a trailing slash, e.g. `https://formfitindia.in` or `https://d12345.cloudfront.net`) so `sitemap.xml`, `robots.txt`, `og:image`, and `<link rel="canonical">` all point to the real origin.
2. **Verify Ownership in Google Search Console**:
   - Open [Google Search Console](https://search.google.com/search-console).
   - Add your property (Domain via DNS TXT if using a custom domain, or URL Prefix `https://...`).
   - If using the HTML Meta Tag verification method, copy the `content="..."` token into GitHub variable `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and trigger `Deploy Production (OIDC)`.
   - Click **Verify**.
3. **Submit Sitemap**:
   - In Search Console → **Sitemaps**, submit `sitemap.xml` (covers `/`, `/photo-resizer`, `/signature-resizer`, `/compress-image`, `/guides`, all 3 illustrated guides, `/about`, `/contact`, `/privacy`, `/terms`).
4. **Request Indexing & Test Rich Results**:
   - Use **URL Inspection** on `/`, `/photo-resizer`, `/signature-resizer`, and `/compress-image` → **Request Indexing**.
   - Test with Google's **Rich Results Test** to confirm `WebApplication` and `FAQPage` JSON-LD validate cleanly.
5. **Custom Domain Tip for SEO**:
   - CloudFront `*.cloudfront.net` works for launching, but registering a clean `.in` / `.com` domain and attaching it with a `us-east-1` ACM certificate + Route 53/Cloudflare DNS significantly improves brand trust and click-through rate in Google Search.
