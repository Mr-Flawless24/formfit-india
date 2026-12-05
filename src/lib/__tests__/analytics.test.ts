import { beforeEach, describe, expect, it } from "vitest";
import {
  clearAnalyticsDedupCache,
  getConsentState,
  getOrRotateDailyId,
  setConsentState,
  trackAnalyticsEvent,
  type StorageLike,
} from "../analytics/client";

function makeMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

describe("consent-gated analytics client", () => {
  beforeEach(() => {
    clearAnalyticsDedupCache();
  });

  it("blocks events when consent is unset or denied", () => {
    const storage = makeMemoryStorage();
    const sent: string[] = [];

    expect(getConsentState(storage)).toBe("unset");
    const okUnset = trackAnalyticsEvent({
      event: "page_view",
      route: "/",
      endpoint: "https://example.invalid/v1/events",
      storage,
      transport: (_u, b) => sent.push(b),
    });
    expect(okUnset).toBe(false);
    expect(sent).toHaveLength(0);

    setConsentState("denied", storage);
    const okDenied = trackAnalyticsEvent({
      event: "download",
      endpoint: "https://example.invalid/v1/events",
      storage,
      transport: (_u, b) => sent.push(b),
    });
    expect(okDenied).toBe(false);
    expect(sent).toHaveLength(0);
  });

  it("rotates daily anonymous ID across UTC dates and deduplicates identical events", () => {
    const storage = makeMemoryStorage();
    setConsentState("granted", storage);

    const day1 = new Date("2026-12-05T10:00:00Z");
    const day2 = new Date("2026-12-06T00:01:00Z");

    const id1a = getOrRotateDailyId(day1, storage);
    const id1b = getOrRotateDailyId(day1, storage);
    expect(id1a).toBe(id1b);

    const sent: string[] = [];
    const first = trackAnalyticsEvent({
      event: "page_view",
      route: "/photo-resizer",
      dedupKey: "/photo-resizer",
      endpoint: "https://example.invalid/v1/events",
      storage,
      now: day1,
      transport: (_u, b) => sent.push(b),
    });
    const dup = trackAnalyticsEvent({
      event: "page_view",
      route: "/photo-resizer",
      dedupKey: "/photo-resizer",
      endpoint: "https://example.invalid/v1/events",
      storage,
      now: day1,
      transport: (_u, b) => sent.push(b),
    });

    expect(first).toBe(true);
    expect(dup).toBe(false);
    expect(sent).toHaveLength(1);
    const parsed = JSON.parse(sent[0]);
    expect(parsed.dailyId).toBe(id1a);
    expect(parsed.event).toBe("page_view");

    const id2 = getOrRotateDailyId(day2, storage);
    expect(id2).not.toBe(id1a);
    expect(id2.startsWith("2026-12-06-")).toBe(true);
  });
});
