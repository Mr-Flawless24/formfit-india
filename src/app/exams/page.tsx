import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Exam Photo & Signature Preset Directory",
  "Browse photo and signature presets for SSC, UPSC, IBPS, SBI, GATE, NEET, JEE, RRB, and global visa portals. Resize locally with zero uploads.",
  "/exams/"
);

const GROUPS = [
  {
    heading: "Central Govt & Civil Services (SSC & UPSC)",
    items: [
      {
        href: "/ssc-photo-signature-resizer/",
        title: "SSC CGL, CHSL, MTS, GD, CPO",
        meta: "200×230 px (20–50 KB) • 140×60 px Sig (10–20 KB)",
      },
      {
        href: "/upsc-photo-signature-resizer/",
        title: "UPSC OTR, CSE, NDA, CDS, CAPF",
        meta: "Min 20 KB JPEG • Photo & 350×150 px Signature",
      },
      {
        href: "/rrb-railway-defence-photo-resizer/",
        title: "Railway RRB NTPC, ALP, Group D & Defence",
        meta: "200×230 px (20–50 / 30–70 KB) • Agniveer / AFCAT",
      },
    ],
  },
  {
    heading: "Banking & Insurance Exams",
    items: [
      {
        href: "/banking-ibps-sbi-photo-resizer/",
        title: "IBPS PO/Clerk/RRB, SBI, RBI, LIC AAO (4-in-1)",
        meta: "Photo, Signature, 240×240 Left Thumb & 800×400 Declaration",
      },
      {
        href: "/ibps-gate-photo-resizer/",
        title: "IBPS Banking & GATE / JAM",
        meta: "200×230 px Banking • 480×640 px GATE / JAM",
      },
    ],
  },
  {
    heading: "Board, Entrance & State Exams",
    items: [
      {
        href: "/hsc-ssc-board-exam-photo-resizer/",
        title: "HSC (12th), SSC (10th), MHT-CET & Scholarships",
        meta: "200×230 px (10–100 KB) • Board & State CET forms",
      },
      {
        href: "/nta-neet-jee-photo-resizer/",
        title: "NTA NEET UG, JEE Main, CUET & UGC NET",
        meta: "Passport & Postcard Photo (10–200 KB) • Sig (4–30 KB)",
      },
    ],
  },
  {
    heading: "Global Passport, Visa & Universal KB Compression",
    items: [
      {
        href: "/us-visa-passport-photo-resizer/",
        title: "US Visa DS-160 & US Passport (2×2 in)",
        meta: "600×600 px • ≤ 240 KB JPEG",
      },
      {
        href: "/uk-schengen-visa-photo-resizer/",
        title: "UK, Schengen, Canada, Australia & UAE Visas",
        meta: "35×45 mm (413×531 px) • 420×540 px",
      },
      {
        href: "/compress-image-under-20kb-50kb/",
        title: "Universal KB Compressor (20 / 50 / 100 / 200 KB)",
        meta: "JPEG, WebP & PNG with 100% Pixel Inspect",
      },
    ],
  },
];

export default function AllExamsDirectoryPage() {
  const flatItems = GROUPS.flatMap((g) => g.items);
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Exam Photo & Signature Preset Directory",
          url: `${SITE_URL}/exams/`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: flatItems.map((item, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: item.title,
              url: `${SITE_URL}${item.href}`,
            })),
          },
        }}
      />
      <SiteHeader activePath="/exams/" />
      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs label="Exam Photo & Signature Preset Directory" path="/exams/" />
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          All Competitive Exams, Boards &amp; Global Visa Presets
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-inksoft">
          Select your exam or visa below to launch the in-browser editor pre-configured to
          its typical pixel and KB limits. Always verify against your active official notice.
        </p>

        <div className="mt-8 space-y-8">
          {GROUPS.map((group) => (
            <section key={group.heading}>
              <h2 className="text-lg font-bold text-ink">{group.heading}</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-indigo/50"
                  >
                    <p className="text-sm font-bold text-ink">{item.title}</p>
                    <p className="mt-1 text-xs text-inksoft">{item.meta}</p>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
