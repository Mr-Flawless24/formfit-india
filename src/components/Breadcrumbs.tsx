import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { SITE_URL } from "@/lib/site-url";

const PDF_CHILD_ROUTES = new Set([
  "/jpg-to-pdf/",
  "/word-to-pdf/",
  "/powerpoint-to-pdf/",
  "/excel-to-pdf/",
  "/html-to-pdf/",
  "/pdf-to-jpg/",
  "/pdf-to-word/",
  "/pdf-to-powerpoint/",
  "/pdf-to-excel/",
  "/pdf-to-pdfa/",
]);

export function Breadcrumbs({ label, path }: { label: string; path: string }) {
  const normalized = path === "/" ? "/" : `${path.replace(/\/+$/, "")}/`;
  const items = [{ label: "Home", path: "/" }];
  if (normalized.startsWith("/guides/")) items.push({ label: "Guides", path: "/guides/" });
  else if (PDF_CHILD_ROUTES.has(normalized)) items.push({ label: "PDF Tools", path: "/pdf-tools/" });
  items.push({ label, path: normalized });
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-5 text-xs leading-6 text-inksoft">
        <ol className="flex flex-wrap items-center gap-x-2">
          {items.map((item, index) => (
            <li key={item.path} className="flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {index === items.length - 1 ? <span aria-current="page">{item.label}</span> : <Link href={item.path} className="hover:text-indigo">{item.label}</Link>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.label, item: SITE_URL + item.path })) }} />
    </>
  );
}
