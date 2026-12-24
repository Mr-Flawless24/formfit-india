import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo">
          404 — Page Not Found
        </p>
        <h1 className="mt-2 text-3xl font-bold text-ink">
          That link didn&apos;t match a FormFit tool
        </h1>
        <p className="mt-3 text-sm text-inksoft">
          Jump straight into one of our in-browser tools below.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/photo-resizer/"
            className="rounded-xl bg-indigo px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-deep"
          >
            Photo Resizer
          </Link>
          <Link
            href="/signature-resizer/"
            className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-raised"
          >
            Signature Resizer
          </Link>
          <Link
            href="/compress-image/"
            className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-raised"
          >
            Compress Image
          </Link>
          <Link
            href="/pdf-tools/"
            className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-raised"
          >
            PDF Tools
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
