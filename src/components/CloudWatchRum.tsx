"use client";

import { useEffect } from "react";
import type { AwsRumConfig } from "aws-rum-web";

const APPLICATION_ID = "6ded7f7f-aca6-4503-80c2-6241fb2216df";
const APPLICATION_VERSION = "1.0.0";
const APPLICATION_REGION = "us-east-1";

const RUM_CONFIG: AwsRumConfig = {
  sessionSampleRate: 1,
  identityPoolId: "us-east-1:4be2cc24-5b9a-4a8a-9ba9-674e3458f83e",
  endpoint: "https://dataplane.rum.us-east-1.amazonaws.com",
  telemetries: ["performance", "errors", "http"],
  allowCookies: true,
  enableXRay: false,
  signing: true,
};

let rumInitialized = false;

/** Initializes AWS CloudWatch RUM once in the browser after hydration. */
export function CloudWatchRum() {
  useEffect(() => {
    if (rumInitialized || typeof window === "undefined") {
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { AwsRum } = await import("aws-rum-web");
        if (cancelled || rumInitialized) return;
        rumInitialized = true;
        new AwsRum(
          APPLICATION_ID,
          APPLICATION_VERSION,
          APPLICATION_REGION,
          RUM_CONFIG
        );
      } catch {
        // Ignore errors thrown during CloudWatch RUM web client initialization.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
