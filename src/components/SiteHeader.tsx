"use client";

import Link from "next/link";
import { AiLogoIcon } from "./ai/AskAiAssistant";
import { useAgentBridge } from "./ai/AgentBridgeContext";
import { BrandLogo } from "./BrandLogo";

const NAV_LINKS = [
  { href: "/photo-resizer", label: "Photo Resizer" },
  { href: "/signature-resizer", label: "Signature Resizer" },
  { href: "/compress-image", label: "Compress KB" },
  { href: "/sheet-workspace", label: "16:9 Sheet" },
  { href: "/exams", label: "All Exams" },
  { href: "/guides", label: "Guides" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteHeader({ activePath }: { activePath?: string }) {
  const { setOpen } = useAgentBridge();

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
        >
          <BrandLogo className="h-9 w-9 shrink-0 shadow-sm" />
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-ink">
              FormFit India
            </span>
            <span className="text-[11px] font-medium text-inksoft">
              Exams &amp; Global Visas • Zero Uploads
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
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-indigo px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          >
            <AiLogoIcon className="h-3.5 w-3.5 text-amber-300" />
            <span>Ask JOB AI</span>
          </button>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 rounded-full bg-indigo px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm"
          >
            <AiLogoIcon className="h-3.5 w-3.5 text-amber-300" />
            <span>JOB AI</span>
          </button>
          <Link
            href="/exams"
            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-stone-50"
          >
            Exams
          </Link>
        </div>
      </div>

      {/* Compact mobile tool bar */}
      <nav
        aria-label="Tool shortcuts"
        className="flex items-center gap-1.5 overflow-x-auto border-t border-stone-200/70 px-4 py-2 md:hidden"
      >
        {NAV_LINKS.slice(0, 5).map((item) => {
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
