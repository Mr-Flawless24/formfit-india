# FormFit India — Pre-Release Checklist

## Build & Quality Gates
- [ ] `npm run lint` passes with zero errors or warnings
- [ ] `npm run typecheck` passes (`tsc --noEmit`)
- [ ] `npm test` passes all unit tests (magic-byte validation, EXIF orientation, render geometry, binary-search quality & feasibility, share-link round-trip, consent-gated analytics)
- [ ] `npm run build` completes static export and `scripts/verify-export.mjs` verifies all HTML/SEO/sample files in `out/`
- [ ] `cd infra && npm run synth` produces valid CloudFormation template for `ap-south-1`

## Functional & Accessibility Checks
- [ ] First screen shows Mode picker, Dropzone/File picker, and Sample buttons (`sample-photo.png`, `sample-signature.png`)
- [ ] Desktop shows workspace left / settings right; mobile shows preview first
- [ ] Keyboard crop controls work (`Arrow` keys pan, `+`/`-` zoom, `R` rotate, `0` reset) with visible focus rings and `aria-live="polite"` feasibility output
- [ ] Touch drag + pinch-to-zoom work on mobile viewport
- [ ] `100% Pixel Inspect` displays exact `1:1` output pixels
- [ ] Transparent signatures show `JPEG Flatten` preview on `#FFFFFF`
- [ ] Honest feasibility warnings appear when target KB cannot be reached (e.g., lossless PNG > Max KB or blank image < Min KB)

## Security, Privacy & Infra
- [ ] `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_ADSENSE_PUB_ID` (if applicable) set before production build
- [ ] No image bytes or PII in share links (`?v=1...`) or analytics payloads
- [ ] Analytics consent defaults to unset/off; daily ID rotates at UTC midnight
- [ ] GitHub Actions `deploy.yml` uses OIDC (`id-token: write`) with zero static AWS access keys
