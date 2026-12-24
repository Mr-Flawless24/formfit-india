import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { AgentBridgeProvider } from "@/components/ai/AgentBridgeContext";
import { AskAiAssistant } from "@/components/ai/AskAiAssistant";
import { ConsentBanner } from "@/components/ConsentBanner";
import { CloudWatchRum } from "@/components/CloudWatchRum";

import { SITE_URL } from "@/lib/site-url";
const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "FormFit India",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  title: {
    default: "FormFit India - Free Photo & Signature Tools",
    template: "%s | FormFit India",
  },
  description: "Resize photos and signatures, compress images, and prepare online application uploads with free browser tools from FormFit India.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  verification: {
    google: GOOGLE_VERIFICATION,
    other: {
      "f15ddf13f358ba742e88d1123f9dc032cde3406b": "f15ddf13f358ba742e88d1123f9dc032cde3406b",
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : {}),
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    alternateLocale: ["en_US", "en_GB"],
    siteName: "FormFit India",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "FormFit India — In-Browser Photo, Signature & KB Resizer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FormFit India — Photo, Signature & KB Resizer",
    description:
      "Prepare exact-pixel, exact-KB photos and signatures for Indian exam & government portals directly in your browser. Zero uploads.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <body className="min-h-screen bg-canvas text-ink antialiased">
        <AgentBridgeProvider>
          {children}
          <AskAiAssistant />
          <ConsentBanner />
          <CloudWatchRum />
        </AgentBridgeProvider>
        <Script id="hilltopads-zone" strategy="afterInteractive">
          {`(function(rqsol){
var d = document,
    s = d.createElement('script'),
    l = d.currentScript || d.scripts[d.scripts.length - 1];
s.settings = rqsol || {};
s.src = "\\/\\/shameful-farm.com\\/bJXHV-sld.Gwl\\/0\\/YJWncO\\/EeRm\\/9PuUZpULlykdPJTMc\\/2pO\\/TsgI4bMXjCkitBNJzyYe5\\/OWDOg-zWM-wL";
s.async = true;
s.referrerPolicy = 'no-referrer-when-downgrade';
l.parentNode.insertBefore(s, l);
})({})`}
        </Script>
      </body>
    </html>
  );
}
