# SEO Implementation Plan (`seo/PLAN.md`)

All work executed on branch `seo/optimization`. No URLs were renamed, deleted, or migrated, so no URL-change approval was required.

| Batch | Findings covered | Files affected | Risk | Approval needed | Verification | Rollback |
|---|---|---|---|---|---|---|
| Batch 1 — PDF Optimization & Bundle Split | PDF-01..PDF-07, A-002 | `src/lib/pdf/converters.ts`, `src/lib/pdf/ooxml.ts`, `src/components/pdf/PdfConverterApp.tsx`, `src/lib/__tests__/pdf-tools.test.ts` | Low | No | `npm run test`, `typecheck`, `lint`, `build` (verify First Load JS drop) | `git revert af7fec9` |
| Batch 2 — Security & Edge Canonicalization | A-001, A-003 | `infra/lib/formfit-stack.ts`, `infra/lambda/ai-chat.ts`, `scripts/ai-dev-proxy.mjs` | Low (requires env var `MILIONSEEK_API_KEY` in prod/local) | No (security fix; owner must rotate key & set env var) | `grep` confirms no secret literal; CDK logic review | `git revert 66d3b65` |
| Batch 3 — Deployment Caching & IndexNow | A-004 | `.github/workflows/deploy.yml` | Low | No | YAML review & S3 sync flags check | `git revert 700f900` |
| Batch 4 — Metadata, Discovery & Regression Tests | A-005, A-006, A-007 | `src/lib/seo.ts`, `scripts/gen-static-assets.mjs`, `src/app/not-found.tsx`, `seo/seo.test.mjs`, `package.json` | Low | No | `npm run build`, `seo/audit.py`, `npm run test:seo` | `git revert 4612f2b cd06b18 91d9232` |
