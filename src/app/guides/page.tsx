import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = pageMetadata(
  "Photo & Signature Preparation Guides",
  "Step-by-step illustrated guides for Indian exam passport photos, clean signature scans, and compressing files to exact KB limits without blur.",
  "/guides/"
);

const GUIDES = [
  {
    href: "/guides/passport-photo-requirements/",
    tag: "Photo Framing",
    title: "Passport & Exam Photo Framing Requirements",
    summary:
      "How to frame head and shoulders inside 200 × 230 px or 480 × 640 px without stretching faces or clipping ears.",
  },
  {
    href: "/guides/signature-scan-guide/",
    tag: "Signature Prep",
    title: "Clean Signature Scans & Transparent-to-JPEG Flattening",
    summary:
      "Why transparent PNG signatures turn black in JPEG forms, how to clean grey phone-camera paper, and keep strokes crisp inside 140 × 60 px.",
  },
  {
    href: "/guides/compress-without-blur/",
    tag: "KB Optimization",
    title: "How to Hit 20–50 KB Without Blurry Text or Faces",
    summary:
      "Why pixel dimensions dictate minimum file size, how binary-search quality works, and when to switch formats.",
  },
];

export default function GuidesIndexPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Photo & Signature Preparation Guides",
          url: `${SITE_URL}/guides/`,
          description:
            "Illustrated guides for framing passport photos, cleaning signature scans, and compressing images to exact KB limits.",
          mainEntity: {
            "@type": "ItemList",
            itemListElement: GUIDES.map((g, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: g.title,
              url: `${SITE_URL}${g.href}`,
            })),
          },
        }}
      />
      <SiteHeader activePath="/guides/" />
      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs label="Photo & Signature Preparation Guides" path="/guides/" />
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Illustrated Preparation Guides
        </h1>
        <p className="mt-2 text-sm text-inksoft">
          Practical visual walkthroughs so your photo, signature, and document scans
          pass portal checks on the first upload.
        </p>

        <div className="mt-8 space-y-4">
          {GUIDES.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="block rounded-2xl border border-line bg-surface p-6 shadow-card transition hover:border-indigo/40"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo">
                {g.tag}
              </span>
              <h2 className="mt-1 text-xl font-bold text-ink">{g.title}</h2>
              <p className="mt-2 text-sm text-inksoft">{g.summary}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
