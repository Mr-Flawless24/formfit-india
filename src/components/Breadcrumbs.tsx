import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { SITE_URL } from "@/lib/site-url";

export function Breadcrumbs({ label, path }: { label: string; path: string }) {
  const items = [{ label: "Home", path: "/" }];
  if (path.startsWith("/guides/")) items.push({ label: "Guides", path: "/guides/" });
  items.push({ label, path: `${path.replace(/\/+$/, "")}/` });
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
