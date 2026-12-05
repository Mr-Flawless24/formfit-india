import type { EditorMode, OutputFormat } from "../types";

export type ConsentState = "granted" | "denied" | "unset";

export type AnalyticsEventName =
  | "page_view"
  | "sample_loaded"
  | "process_success"
  | "feasibility_warning"
  | "download"
  | "share_link_copied";

export interface AnalyticsPayload {
  v: 1;
  event: AnalyticsEventName;
  eventId: string;
  dailyId: string;
  route?: string;
  mode?: EditorMode;
  presetId?: string;
  format?: OutputFormat;
  feasible?: boolean;
  tsBucket: string; // YYYY-MM-DDTHH
}

const CONSENT_KEY = "formfit_analytics_consent";
const DAILY_ID_KEY = "formfit_daily_id";

const sentDedups = new Set<string>();

export function getUtcDateString(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function getHourBucket(now = new Date()): string {
  return now.toISOString().slice(0, 13);
}

function generateRandomHex(bytes = 8): string {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const arr = new Uint8Array(bytes);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return Math.random().toString(16).slice(2, 2 + bytes * 2).padEnd(bytes * 2, "0");
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function getConsentState(storage: StorageLike | null = getBrowserStorage()): ConsentState {
  if (!storage) return "unset";
  try {
    const val = storage.getItem(CONSENT_KEY);
    if (val === "granted" || val === "denied") return val;
    return "unset";
  } catch {
    return "unset";
  }
}

export function setConsentState(
  state: Exclude<ConsentState, "unset">,
  storage: StorageLike | null = getBrowserStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(CONSENT_KEY, state);
    if (state === "denied") {
      storage.removeItem(DAILY_ID_KEY);
      sentDedups.clear();
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function getOrRotateDailyId(
  now = new Date(),
  storage: StorageLike | null = getBrowserStorage()
): string {
  const today = getUtcDateString(now);
  if (!storage) return `${today}-${generateRandomHex(6)}`;

  try {
    const raw = storage.getItem(DAILY_ID_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { date?: string; id?: string };
      if (parsed.date === today && typeof parsed.id === "string" && parsed.id.length >= 8) {
        return parsed.id;
      }
    }
    const nextId = `${today}-${generateRandomHex(6)}`;
    storage.setItem(DAILY_ID_KEY, JSON.stringify({ date: today, id: nextId }));
    return nextId;
  } catch {
    return `${today}-${generateRandomHex(6)}`;
  }
}

export function clearAnalyticsDedupCache(): void {
  sentDedups.clear();
}

export interface TrackOptions {
  event: AnalyticsEventName;
  dedupKey?: string;
  route?: string;
  mode?: EditorMode;
  presetId?: string;
  format?: OutputFormat;
  feasible?: boolean;
  endpoint?: string;
  storage?: StorageLike | null;
  now?: Date;
  transport?: (url: string, body: string) => void;
}

export function trackAnalyticsEvent(opts: TrackOptions): boolean {
  const storage = opts.storage === undefined ? getBrowserStorage() : opts.storage;
  if (getConsentState(storage) !== "granted") {
    return false;
  }

  const endpoint =
    opts.endpoint ?? process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT ?? "";
  const now = opts.now ?? new Date();
  const dailyId = getOrRotateDailyId(now, storage);
  const dedup = `${dailyId}:${opts.event}:${opts.dedupKey ?? opts.route ?? opts.presetId ?? "default"}`;

  if (sentDedups.has(dedup)) {
    return false;
  }
  sentDedups.add(dedup);

  if (!endpoint) {
    return false;
  }

  const payload: AnalyticsPayload = {
    v: 1,
    event: opts.event,
    eventId: generateRandomHex(8),
    dailyId,
    route: opts.route,
    mode: opts.mode,
    presetId: opts.presetId,
    format: opts.format,
    feasible: opts.feasible,
    tsBucket: getHourBucket(now),
  };

  const body = JSON.stringify(payload);

  if (opts.transport) {
    try {
      opts.transport(endpoint, body);
      return true;
    } catch {
      return false;
    }
  }

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(endpoint, blob)) {
        return true;
      }
    }
    if (typeof fetch === "function") {
      void fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
        mode: "cors",
      }).catch(() => {});
      return true;
    }
  } catch {
    // Fire-and-forget: never disrupt user flow
  }

  return false;
}
