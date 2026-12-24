import Link from "next/link";
import { PDF_FROM_TOOLS, PDF_TO_TOOLS, type PdfToolId } from "@/lib/pdf/catalog";
import { PdfToolIcon } from "./PdfToolIcon";

interface PdfToolsDirectoryProps {
  activeToolId?: PdfToolId;
  compact?: boolean;
  heading?: string;
  subheading?: string;
}

export function PdfToolsDirectory({
  activeToolId,
  compact = false,
  heading,
  subheading,
}: PdfToolsDirectoryProps) {
  return (
    <section
      aria-label="Convert to and from PDF tools"
      className={`rounded-2xl border border-line bg-surface shadow-card ${
        compact ? "p-5" : "p-6 sm:p-8"
      }`}
    >
      {(heading || subheading) && (
        <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {heading && (
              <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
                {heading}
              </h2>
            )}
            {subheading && (
              <p className="mt-1 max-w-2xl text-xs text-inksoft sm:text-sm">
                {subheading}
              </p>
            )}
          </div>
          {!activeToolId && (
            <Link
              href="/pdf-tools/"
              className="mt-2 inline-flex shrink-0 items-center text-xs font-semibold text-indigo hover:underline sm:mt-0"
            >
              Open PDF Tools Hub →
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-2 md:gap-10">
        {/* Column 1: CONVERT TO PDF */}
        <div>
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-inksoft">
            Convert to PDF
          </p>
          <ul className="space-y-2">
            {PDF_TO_TOOLS.map((tool) => {
              const active = activeToolId === tool.id;
              return (
                <li key={tool.id}>
                  <Link
                    href={tool.route}
                    aria-current={active ? "page" : undefined}
                    className={`group flex min-h-[54px] items-center gap-3.5 rounded-xl border px-3.5 py-2.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                      active
                        ? "border-indigo bg-indigo-soft/80 shadow-sm"
                        : "border-line/70 bg-canvas/70 hover:border-indigo/60 hover:bg-raised"
                    }`}
                  >
                    <PdfToolIcon tool={tool} size={compact ? "sm" : "md"} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold tracking-tight text-ink group-hover:text-white">
                        {tool.shortLabel}
                      </span>
                      {!compact && (
                        <span className="mt-0.5 block truncate text-[11px] text-inksoft">
                          {tool.outputLabel} • Zero uploads
                        </span>
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-sm font-semibold text-inksoft transition-transform group-hover:translate-x-0.5 group-hover:text-indigo"
                    >
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Column 2: CONVERT FROM PDF */}
        <div>
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-inksoft">
            Convert from PDF
          </p>
          <ul className="space-y-2">
            {PDF_FROM_TOOLS.map((tool) => {
              const active = activeToolId === tool.id;
              return (
                <li key={tool.id}>
                  <Link
                    href={tool.route}
                    aria-current={active ? "page" : undefined}
                    className={`group flex min-h-[54px] items-center gap-3.5 rounded-xl border px-3.5 py-2.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                      active
                        ? "border-indigo bg-indigo-soft/80 shadow-sm"
                        : "border-line/70 bg-canvas/70 hover:border-indigo/60 hover:bg-raised"
                    }`}
                  >
                    <PdfToolIcon tool={tool} size={compact ? "sm" : "md"} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold tracking-tight text-ink group-hover:text-white">
                        {tool.shortLabel}
                      </span>
                      {!compact && (
                        <span className="mt-0.5 block truncate text-[11px] text-inksoft">
                          {tool.outputLabel} • Zero uploads
                        </span>
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-sm font-semibold text-inksoft transition-transform group-hover:translate-x-0.5 group-hover:text-indigo"
                    >
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
