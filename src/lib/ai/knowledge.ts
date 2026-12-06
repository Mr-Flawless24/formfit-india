export interface ExamSpecEntry {
  id: string;
  name: string;
  category: "central" | "banking" | "board" | "entrance" | "railway" | "visa";
  typicalCycle: string;
  photoSpec: string;
  signatureSpec: string;
  extraDocs?: string;
  route: string;
  defaultPhotoPresetId: string;
  defaultSigPresetId?: string;
}

export const EXAM_CATALOG: ExamSpecEntry[] = [
  {
    id: "ssc-cgl-chsl",
    name: "SSC (CGL, CHSL, MTS, GD, CPO, Stenographer)",
    category: "central",
    typicalCycle: "Annual cycles across Q1–Q4 on ssc.gov.in (verify active notice)",
    photoSpec: "200 × 230 px (3.5 × 4.5 cm), 20–50 KB JPEG, plain light background",
    signatureSpec: "140 × 60 px (4.0 × 2.0 cm), 10–20 KB JPEG on white paper",
    extraDocs: "Recent SSC forms also use live webcam capture for the photo.",
    route: "/ssc-photo-signature-resizer/",
    defaultPhotoPresetId: "photo-upsc-ssc",
    defaultSigPresetId: "sig-ssc-ibps",
  },
  {
    id: "upsc-otr-cse",
    name: "UPSC (OTR, Civil Services CSE, NDA, CDS, CAPF, IES)",
    category: "central",
    typicalCycle: "NDA/CDS twice yearly; CSE/IFoS/CAPF annual on upsconline.nic.in",
    photoSpec: "200 × 230 px or 350 × 350–1000 × 1000 px, 20–300 KB JPEG",
    signatureSpec: "350 × 150 px, 20–300 KB JPEG on white paper",
    extraDocs: "Check notice for name/date-on-photo rules when applicable.",
    route: "/upsc-photo-signature-resizer/",
    defaultPhotoPresetId: "photo-upsc-ssc",
    defaultSigPresetId: "sig-upsc",
  },
  {
    id: "ibps-sbi-banking",
    name: "Banking (IBPS PO, Clerk, RRB, SBI PO/Clerk, RBI Grade B, LIC AAO)",
    category: "banking",
    typicalCycle: "IBPS RRB/PO/Clerk & SBI cycles run mid-to-late year on ibps.in / sbi.co.in",
    photoSpec: "200 × 230 px, 20–50 KB JPEG",
    signatureSpec: "140 × 60 px, 10–20 KB JPEG (black ink on white paper, not all-caps)",
    extraDocs:
      "Left Thumb Impression: 240 × 240 px (20–50 KB JPEG) & Handwritten Declaration: 800 × 400 px (50–100 KB JPEG)",
    route: "/banking-ibps-sbi-photo-resizer/",
    defaultPhotoPresetId: "photo-ibps",
    defaultSigPresetId: "sig-ssc-ibps",
  },
  {
    id: "rrb-railway-defence",
    name: "Railway RRB (NTPC, ALP, Technician, Group D, RPF) & Defence (Agniveer, AFCAT)",
    category: "railway",
    typicalCycle: "Rolling CEN notifications on rrbapply.gov.in / joinindianarmy.nic.in",
    photoSpec: "200 × 230 px (35 × 45 mm), 20–50 KB or 30–70 KB JPEG",
    signatureSpec: "140 × 60 px, 10–40 KB JPEG",
    route: "/rrb-railway-defence-photo-resizer/",
    defaultPhotoPresetId: "photo-rrb",
    defaultSigPresetId: "sig-ssc-ibps",
  },
  {
    id: "nta-neet-jee",
    name: "NTA (NEET UG, JEE Main, CUET UG/PG, UGC NET)",
    category: "entrance",
    typicalCycle: "JEE Main (Jan & Apr sessions), NEET UG (May), CUET (Spring) on nta.ac.in",
    photoSpec: "200 × 230 px (or 4×6 postcard 800×1200 px), 10–200 KB JPEG, 80% face",
    signatureSpec: "280 × 120 px, 4–30 KB JPEG",
    route: "/nta-neet-jee-photo-resizer/",
    defaultPhotoPresetId: "photo-nta",
    defaultSigPresetId: "sig-nta",
  },
  {
    id: "gate-jam",
    name: "GATE & IIT JAM",
    category: "entrance",
    typicalCycle: "Applications typically Aug–Oct, exam in Feb",
    photoSpec: "480 × 640 px (3:4 portrait), 10–200 KB JPEG",
    signatureSpec: "560 × 160 px (7:2 box), 5–200 KB JPEG",
    route: "/ibps-gate-photo-resizer/",
    defaultPhotoPresetId: "photo-gate",
    defaultSigPresetId: "sig-gate",
  },
  {
    id: "hsc-ssc-boards",
    name: "HSC (Class 12), SSC (Class 10), MHT-CET & State Scholarships",
    category: "board",
    typicalCycle: "Board registrations & state CET/scholarship windows across academic year",
    photoSpec: "200 × 230 px, 10–100 KB JPEG",
    signatureSpec: "140 × 60 px, 10–50 KB JPEG",
    route: "/hsc-ssc-board-exam-photo-resizer/",
    defaultPhotoPresetId: "photo-hsc-board",
    defaultSigPresetId: "sig-ssc-ibps",
  },
  {
    id: "us-visa-ds160",
    name: "US Visa (DS-160, F1, B1/B2, H1B, DV Lottery) & US Passport",
    category: "visa",
    typicalCycle: "Year-round",
    photoSpec: "600 × 600 px (2 × 2 inch square), ≤ 240 KB JPEG, plain white/off-white wall",
    signatureSpec: "Not required for DS-160 photo upload",
    route: "/us-visa-passport-photo-resizer/",
    defaultPhotoPresetId: "photo-us-visa",
  },
  {
    id: "uk-schengen-visa",
    name: "UK, Schengen EU, Canada IRCC, Australia & UAE Visas",
    category: "visa",
    typicalCycle: "Year-round",
    photoSpec: "413 × 531 px (35 × 45 mm at 300 DPI) or 420 × 540 px, ≤ 240–500 KB JPEG",
    signatureSpec: "Not required for visa photo upload",
    route: "/uk-schengen-visa-photo-resizer/",
    defaultPhotoPresetId: "photo-uk-schengen",
  },
];

export const ALLOWED_INTERNAL_ROUTES = new Set<string>([
  "/",
  "/sheet-workspace/",
  "/photo-resizer/",
  "/signature-resizer/",
  "/compress-image/",
  "/exams/",
  "/ssc-photo-signature-resizer/",
  "/upsc-photo-signature-resizer/",
  "/nta-neet-jee-photo-resizer/",
  "/ibps-gate-photo-resizer/",
  "/hsc-ssc-board-exam-photo-resizer/",
  "/rrb-railway-defence-photo-resizer/",
  "/banking-ibps-sbi-photo-resizer/",
  "/us-visa-passport-photo-resizer/",
  "/uk-schengen-visa-photo-resizer/",
  "/compress-image-under-20kb-50kb/",
  "/guides/",
  "/guides/passport-photo-requirements/",
  "/guides/signature-scan-guide/",
  "/guides/compress-without-blur/",
]);
