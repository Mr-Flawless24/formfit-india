"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  getConsentState,
  setConsentState,
  trackAnalyticsEvent,
  type ConsentState,
} from "@/lib/analytics/client";

export function ConsentBanner() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<ConsentState>("granted"); // avoid SSR flash until mounted
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const current = getConsentState();
    setConsent(current);

    if (current === "granted") {
      trackAnalyticsEvent({
        event: "page_view",
        route: pathname || "/",
        dedupKey: pathname || "/",
      });
    }

    const onConsentChange = (e: Event) => {
      const detail = (e as CustomEvent<ConsentState>).detail;
      setConsent(detail);
    };
    window.addEventListener("formfit-consent-change", onConsentChange);
    return () => window.removeEventListener("formfit-consent-change", onConsentChange);
  }, [pathname]);

  if (!mounted || consent !== "unset") {
    return null;
  }

  const handleAccept = () => {
    setConsentState("granted");
    setConsent("granted");
    window.dispatchEvent(new CustomEvent("formfit-consent-change", { detail: "granted" }));
    trackAnalyticsEvent({
      event: "page_view",
      route: pathname || "/",
      dedupKey: pathname || "/",
    });
  };

  const handleDecline = () => {
    setConsentState("denied");
    setConsent("denied");
    window.dispatchEvent(new CustomEvent("formfit-consent-change", { detail: "denied" }));
  };

  return (
    <aside
      aria-label="Analytics consent"
      className="fixed bottom-20 left-4 right-4 z-30 max-w-xl rounded-xl border border-stone-300 bg-white p-4 shadow-card sm:bottom-4 sm:left-6 sm:right-auto"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs leading-relaxed text-inksoft">
          <p className="font-semibold text-ink">Privacy-first anonymous metrics?</p>
          <p className="mt-0.5">
            Your images never leave your browser. With your consent, we count preset usage
            using a daily-rotating anonymous ID (zero cookies, zero cross-day tracking).
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleDecline}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="rounded-lg bg-indigo px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          >
            Allow Anonymous Counts
          </button>
        </div>
      </div>
    </aside>
  );
}
