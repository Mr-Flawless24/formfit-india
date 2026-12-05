import Link from "next/link";

const NAV_LINKS = [
  { href: "/photo-resizer", label: "Photo Resizer" },
  { href: "/signature-resizer", label: "Signature Resizer" },
  { href: "/compress-image", label: "Compress KB" },
  { href: "/guides", label: "Guides" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteHeader({ activePath }: { activePath?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo text-sm font-bold text-canvas shadow-sm"
          >
            FF
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-ink">
              FormFit India
            </span>
            <span className="text-[11px] font-medium text-inksoft">
              100% In-Browser • Zero Uploads
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = activePath === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                  active
                    ? "bg-indigo-soft text-indigo-deep"
                    : "text-inksoft hover:bg-stone-200/60 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/guides"
            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-stone-50"
          >
            Guides
          </Link>
        </div>
      </div>

      {/* Compact mobile tool bar */}
      <nav
        aria-label="Tool shortcuts"
        className="flex items-center gap-1.5 overflow-x-auto border-t border-stone-200/70 px-4 py-2 md:hidden"
      >
        {NAV_LINKS.slice(0, 4).map((item) => {
          const active = activePath === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                active
                  ? "bg-indigo text-white"
                  : "bg-white text-inksoft ring-1 ring-stone-200"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
