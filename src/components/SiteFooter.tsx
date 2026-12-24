"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getConsentState, setConsentState, type ConsentState } from "@/lib/analytics/client";
import { BrandLogo } from "./BrandLogo";

export function SiteFooter() {
  const [consent, setConsent] = useState<ConsentState>("unset");

  useEffect(() => {
    setConsent(getConsentState());
  }, []);

  const toggleConsent = () => {
    const next = consent === "granted" ? "denied" : "granted";
    setConsentState(next);
    setConsent(next);
    window.dispatchEvent(new CustomEvent("formfit-consent-change", { detail: next }));
  };

  return (
    <footer className="mt-16 border-t border-line bg-surface/70">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <BrandLogo className="h-7 w-7 shrink-0" />
              <p className="text-sm font-bold text-ink">FormFit India</p>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-inksoft">
              Free, privacy-first in-browser photo, signature, thumb impression,
              handwritten declaration, and exact-KB resizer for HSC/SSC boards, SSC CGL,
              UPSC, Banking (IBPS/SBI), Railway RRB, NTA NEET/JEE, and Global Visas.
            </p>
            <nav aria-label="Guides and legal links" className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-inksoft">
                Trust &amp; Legal
              </p>
              <ul className="mt-2 space-y-1 text-xs">
                <li>
                  <Link href="/about/" className="text-inksoft hover:text-indigo">
                    About FormFit India
                  </Link>
                </li>
                <li>
                  <Link href="/privacy/" className="text-inksoft hover:text-indigo">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms/" className="text-inksoft hover:text-indigo">
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link href="/contact/" className="text-inksoft hover:text-indigo">
                    Contact &amp; Spec Corrections
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <nav aria-label="KB and image compression tools">
            <p className="text-xs font-semibold uppercase tracking-wider text-inksoft">
              KB &amp; Image Tools
            </p>
            <ul className="mt-2.5 space-y-1.5 text-sm">
              <li>
                <Link href="/photo-resizer/" className="text-inksoft hover:text-indigo">
                  Passport &amp; Exam Photo Resizer
                </Link>
              </li>
              <li>
                <Link href="/signature-resizer/" className="text-inksoft hover:text-indigo">
                  Signature, Thumb &amp; Declaration
                </Link>
              </li>
              <li>
                <Link href="/sheet-workspace/" className="text-inksoft hover:text-indigo">
                  16:9 Photo + Signature Workspace
                </Link>
              </li>
              <li>
                <Link href="/compress-image/" className="text-inksoft hover:text-indigo">
                  Compress Image to Exact KB
                </Link>
              </li>
              <li>
                <Link href="/image-resizer-in-kb/" className="text-inksoft hover:text-indigo">
                  Image Resizer in KB (10–200 KB)
                </Link>
              </li>
              <li>
                <Link href="/reduce-image-size-in-kb/" className="text-inksoft hover:text-indigo">
                  Reduce Image Size in KB
                </Link>
              </li>
              <li>
                <Link href="/compress-image-under-20kb-50kb/" className="text-inksoft hover:text-indigo">
                  Compress Under 20 KB / 50 KB
                </Link>
              </li>
              <li>
                <Link href="/resize-image-to-20kb/" className="text-inksoft hover:text-indigo">
                  Resize Image to 20 KB
                </Link>
              </li>
              <li>
                <Link href="/resize-image-to-50kb/" className="text-inksoft hover:text-indigo">
                  Resize Image to 50 KB
                </Link>
              </li>
              <li>
                <Link href="/resize-image-to-100kb/" className="text-inksoft hover:text-indigo">
                  Resize Image to 100 KB
                </Link>
              </li>
              <li>
                <Link href="/resize-image-to-200kb/" className="text-inksoft hover:text-indigo">
                  Resize Image to 200 KB
                </Link>
              </li>
              <li>
                <Link href="/bulk-image-resizer-in-kb/" className="text-inksoft hover:text-indigo">
                  Bulk Image Resizer in KB
                </Link>
              </li>
              <li>
                <Link href="/mb-to-kb-image-converter/" className="text-inksoft hover:text-indigo">
                  MB to KB Image Converter
                </Link>
              </li>
              <li>
                <Link href="/jpg-png-webp-resizer-in-kb/" className="text-inksoft hover:text-indigo">
                  JPG, PNG &amp; WebP Resizer in KB
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Indian exam and global visa presets">
            <p className="text-xs font-semibold uppercase tracking-wider text-inksoft">
              Exam &amp; Visa Presets
            </p>
            <ul className="mt-2.5 space-y-1.5 text-sm">
              <li>
                <Link href="/exams/" className="font-semibold text-indigo hover:underline">
                  All Competitive Exams Directory
                </Link>
              </li>
              <li>
                <Link href="/ssc-photo-signature-resizer/" className="text-inksoft hover:text-indigo">
                  SSC CGL / CHSL Photo &amp; Signature
                </Link>
              </li>
              <li>
                <Link href="/upsc-photo-signature-resizer/" className="text-inksoft hover:text-indigo">
                  UPSC OTR Photo &amp; Signature
                </Link>
              </li>
              <li>
                <Link href="/nta-neet-jee-photo-resizer/" className="text-inksoft hover:text-indigo">
                  NTA NEET / JEE Photo &amp; Signature
                </Link>
              </li>
              <li>
                <Link href="/banking-ibps-sbi-photo-resizer/" className="text-inksoft hover:text-indigo">
                  Banking (IBPS / SBI 4-in-1)
                </Link>
              </li>
              <li>
                <Link href="/ibps-gate-photo-resizer/" className="text-inksoft hover:text-indigo">
                  IBPS &amp; GATE Photo Resizer
                </Link>
              </li>
              <li>
                <Link href="/hsc-ssc-board-exam-photo-resizer/" className="text-inksoft hover:text-indigo">
                  HSC / SSC Board &amp; CET
                </Link>
              </li>
              <li>
                <Link href="/rrb-railway-defence-photo-resizer/" className="text-inksoft hover:text-indigo">
                  RRB Railway &amp; Defence
                </Link>
              </li>
              <li>
                <Link href="/pan-card-passport-photo-resizer-in-kb/" className="text-inksoft hover:text-indigo">
                  PAN Card &amp; Passport Photo in KB
                </Link>
              </li>
              <li>
                <Link href="/us-visa-passport-photo-resizer/" className="text-inksoft hover:text-indigo">
                  US Visa DS-160 (600×600)
                </Link>
              </li>
              <li>
                <Link href="/uk-schengen-visa-photo-resizer/" className="text-inksoft hover:text-indigo">
                  UK &amp; Schengen Visa (35×45 mm)
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Preparation guides">
            <p className="text-xs font-semibold uppercase tracking-wider text-inksoft">
              Preparation Guides
            </p>
            <ul className="mt-2.5 space-y-1.5 text-sm">
              <li>
                <Link
                  href="/guides/"
                  className="font-semibold text-indigo hover:underline"
                >
                  All Preparation Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/passport-photo-requirements/"
                  className="text-inksoft hover:text-indigo"
                >
                  Passport Photo Framing Requirements
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/signature-scan-guide/"
                  className="text-inksoft hover:text-indigo"
                >
                  Clean Signature Scan &amp; Flatten Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/compress-without-blur/"
                  className="text-inksoft hover:text-indigo"
                >
                  Compress to 20–50 KB Without Blur
                </Link>
              </li>
            </ul>

            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-inksoft">
              PDF Tools (Zero Uploads)
            </p>
            <ul className="mt-2.5 space-y-1.5 text-sm">
              <li>
                <Link href="/pdf-tools/" className="font-semibold text-indigo hover:underline">
                  All 10 PDF Converters
                </Link>
              </li>
              <li>
                <Link href="/jpg-to-pdf/" className="text-inksoft hover:text-indigo">
                  JPG to PDF
                </Link>
              </li>
              <li>
                <Link href="/word-to-pdf/" className="text-inksoft hover:text-indigo">
                  Word to PDF
                </Link>
              </li>
              <li>
                <Link href="/powerpoint-to-pdf/" className="text-inksoft hover:text-indigo">
                  PowerPoint to PDF
                </Link>
              </li>
              <li>
                <Link href="/excel-to-pdf/" className="text-inksoft hover:text-indigo">
                  Excel to PDF
                </Link>
              </li>
              <li>
                <Link href="/html-to-pdf/" className="text-inksoft hover:text-indigo">
                  HTML to PDF
                </Link>
              </li>
              <li>
                <Link href="/pdf-to-jpg/" className="text-inksoft hover:text-indigo">
                  PDF to JPG
                </Link>
              </li>
              <li>
                <Link href="/pdf-to-word/" className="text-inksoft hover:text-indigo">
                  PDF to Word
                </Link>
              </li>
              <li>
                <Link href="/pdf-to-powerpoint/" className="text-inksoft hover:text-indigo">
                  PDF to PowerPoint
                </Link>
              </li>
              <li>
                <Link href="/pdf-to-excel/" className="text-inksoft hover:text-indigo">
                  PDF to Excel
                </Link>
              </li>
              <li>
                <Link href="/pdf-to-pdfa/" className="text-inksoft hover:text-indigo">
                  PDF to PDF/A
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-xs text-inksoft sm:flex-row sm:items-center">
          <p>
            Preset dimensions are helpful starting points — always verify against your
            active official notification before uploading.
          </p>
          <button
            type="button"
            onClick={toggleConsent}
            className="rounded-md border border-line bg-surface px-2.5 py-1 font-medium text-ink hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          >
            Anonymous Analytics:{" "}
            {consent === "granted" ? "On (Click to disable)" : "Off (Click to enable)"}
          </button>
        </div>
      </div>
    </footer>
  );
}
