"use client";

import Link from "next/link";
import { AiLogoIcon } from "./ai/AskAiAssistant";
import { useAgentBridge } from "./ai/AgentBridgeContext";
import { BrandLogo } from "./BrandLogo";

const NAV_LINKS = [
  { href: "/photo-resizer/", label: "Photo Resizer", mobileLabel: "Photo" },
  { href: "/signature-resizer/", label: "Signature Resizer", mobileLabel: "Signature" },
  { href: "/compress-image/", label: "Compress KB", mobileLabel: "Compress KB" },
  { href: "/pdf-tools/", label: "PDF Tools", mobileLabel: "PDF Tools" },
  { href: "/sheet-workspace/", label: "16:9 Sheet", mobileLabel: "16:9 Sheet" },
  { href: "/exams/", label: "All Exams", mobileLabel: "Exams" },
  { href: "/guides/", label: "Guides", mobileLabel: "Guides" },
];

function normalizeNavPath(p?: string): string {
  if (!p) return "";
  return p === "/" ? "/" : `${p.replace(/\/+$/, "")}/`;
}

export function SiteHeader({ activePath }: { activePath?: string }) {
  const { setOpen, setActiveTab } = useAgentBridge();
  const normalizedActive = normalizeNavPath(activePath);

  const openAssistantTab = (tab: "job" | "editor") => {
    setActiveTab(tab);
    setOpen(true);
  };

  return (
    <header className="site-header sticky top-0 z-30 border-b border-line bg-canvas xl:bg-canvas/95 xl:backdrop-blur-sm">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-indigo focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
        >
          <BrandLogo className="h-9 w-9 shrink-0 shadow-sm" />
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-ink">
              FormFit India
            </span>
            <span className="text-[11px] font-medium text-inksoft">
              Exams &amp; Visas • Zero Uploads
            </span>
          </span>
        </Link>

        {/* Organized Desktop Tabs + Direct AI Split Triggers */}
        <div className="hidden items-center gap-2.5 xl:flex">
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1 rounded-xl border border-line/90 bg-surface p-1 shadow-sm"
          >
            {NAV_LINKS.map((item) => {
              const active = normalizedActive === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo lg:px-3 lg:text-[13px] ${
                    active
                      ? "bg-indigo text-white shadow-sm"
                      : "text-inksoft hover:bg-raised hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 rounded-full bg-indigo-soft p-1 ring-1 ring-indigo/20">
            <button
              type="button"
              onClick={() => openAssistantTab("job")}
              className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-full bg-indigo px-3 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
            >
              <AiLogoIcon className="h-3.5 w-3.5 text-amber-300" />
              <span>Job AI</span>
            </button>
            <button
              type="button"
              onClick={() => openAssistantTab("editor")}
              className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold text-indigo-deep transition hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
            >
              Editor AI
            </button>
          </div>
        </div>

        {/* Mobile Quick Actions */}
        <div className="flex items-center gap-1.5 xl:hidden">
          <button
            type="button"
            onClick={() => openAssistantTab("job")}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-indigo px-3 py-1.5 text-xs font-semibold text-white shadow-sm active:scale-[0.98]"
          >
            <AiLogoIcon className="h-3.5 w-3.5 text-amber-300" />
            <span>Job AI</span>
          </button>
          <button
            type="button"
            onClick={() => openAssistantTab("editor")}
            className="inline-flex min-h-[44px] items-center rounded-full border border-indigo/30 bg-indigo-soft px-3 py-1.5 text-xs font-semibold text-indigo-deep active:scale-[0.98]"
          >
            Editor AI
          </button>
        </div>
      </div>

      {/* Organized Mobile Navigation Tabs (zero blur lag, fast touch targets) */}
      <nav
        aria-label="Tool shortcuts"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-line/80 bg-surface/95 px-4 py-2 xl:hidden"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {NAV_LINKS.map((item) => {
          const active = normalizedActive === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                active
                  ? "bg-indigo text-white shadow-sm"
                  : "bg-canvas text-ink ring-1 ring-line active:bg-raised"
              }`}
            >
              {item.mobileLabel}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
