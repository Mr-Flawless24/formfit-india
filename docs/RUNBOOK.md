# FormFit India — Operations Runbook

## 1. Architecture Summary

- **Frontend:** Next.js 14 static export (`output: "export"`) hosted in a private S3 bucket behind CloudFront (OAC, HTTPS redirect, security response headers, CloudFront Function rewriting extensionless paths to `.html`).
- **Image Engine:** 100% client-side in-browser (`src/lib/image/`). No images, filenames, or EXIF metadata ever leave the user's device.
- **First-Party Analytics:** Consent-gated (`formfit_analytics_consent` in `localStorage`) using a UTC daily-rotating random ID (`formfit_daily_id`) and fire-and-forget `sendBeacon`/`fetch`.
- **Backend Ingest (AWS `ap-south-1` Mumbai default):**
  - API Gateway HTTP API (`POST /v1/events`) with CORS and stage throttling (`50 RPS / 100 burst`).
  - Lambda (`AnalyticsIngestFn`, Node 20) validates schema and performs conditional `PutItem` into DynamoDB (`FormFitEventsDedup`, 48h TTL).
  - CloudWatch EMF metrics under namespace `FormFitIndia/Production` feeding dashboard `FormFitIndia-Production`.
  - AWS Budgets monthly cost alert (`FormFitIndia-Monthly-Budget`).

## 2. Local Development & Verification Commands

```bash
# Generate static samples, sitemap.xml, robots.txt, ads.txt, icons
node scripts/gen-static-assets.mjs

# Run lint, typecheck, unit tests, static export build + verification
npm run lint
npm run typecheck
npm test
npm run build

# Synthesize CloudFormation template for ap-south-1
cd infra && npm ci && npm run synth

# Run Playwright E2E against out/
npm run e2e
```

## 3. Initial AWS Bootstrap & Deploy (`ap-south-1`)

```bash
cd infra
npx cdk bootstrap aws://<ACCOUNT_ID>/ap-south-1
npx cdk deploy \
  -c githubRepo="your-org/formfit-india" \
  -c monthlyBudgetUsd=10 \
  -c alertEmail="ops@formfitindia.in"
```

After deployment, configure GitHub repository variables (no long-lived AWS keys needed):
- `AWS_DEPLOY_ROLE_ARN` = `GitHubDeployRoleArn` output
- `SITE_BUCKET_NAME` = `SiteBucketName` output
- `CLOUDFRONT_DISTRIBUTION_ID` = `DistributionId` output
- `NEXT_PUBLIC_SITE_URL` = your production domain (e.g. `https://formfitindia.in`)
- `NEXT_PUBLIC_ANALYTICS_ENDPOINT` = `AnalyticsEndpoint` output

## 4. Incident & Rollback Procedures

- **Bad static build deployed:** Re-run the `Deploy Production (OIDC)` workflow on the previous green commit, or sync a prior `out/` artifact to S3 and invalidate `/*` on CloudFront.
- **Analytics spike / abuse:** API Gateway stage throttling caps requests at 50 RPS / 100 burst. Lower the rate limit or disable the `POST /v1/events` route without affecting static site availability (client fails silently on analytics errors).
- **Budget threshold email:** Inspect `FormFitIndia-Production` CloudWatch dashboard for CloudFront egress or API Gateway request spikes.
