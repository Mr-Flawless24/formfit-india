# FormFit India

Free, 100% in-browser photo, signature, and exact-KB image preparation tool for Indian exam and government portal applicants (UPSC, SSC, NTA, IBPS, GATE, Passport).

- **Zero uploads**: validation (magic bytes), EXIF orientation correction, cropping, white-box JPEG flattening, and binary-search KB optimization all run locally in the browser.
- **Static export**: built with Next.js 14 (`output: "export"`), TypeScript, and Tailwind CSS.
- **Cloud-ready (`ap-south-1` Mumbai)**: AWS CDK stack (`infra/`) with S3 + CloudFront OAC, canonical 301 trailing-slash redirect, API Gateway + Lambda + DynamoDB TTL dedup for consent-gated first-party analytics, `FormFitIndia-Production` CloudWatch dashboard, monthly budget alert, and GitHub Actions OIDC deploy.

## Quick Commands

```bash
npm install
npm run lint
npm run typecheck
npm test
npm run build
cd infra && npm install && npm run synth
npm run e2e
```

See [docs/DEPLOY_GITHUB_CLOUD_SEO.md](docs/DEPLOY_GITHUB_CLOUD_SEO.md) for pushing to `Mr-Flawless24`, deploying to AWS, and indexing in Google Search Console.
