import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { AgentBridgeProvider } from "@/components/ai/AgentBridgeContext";
import { AskAiAssistant } from "@/components/ai/AskAiAssistant";
import { ConsentBanner } from "@/components/ConsentBanner";

import { SITE_URL } from "@/lib/site-url";
const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "FormFit India",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  title: {
    default: "Image Resizer in KB — Free Photo, Signature & MB to KB Converter | FormFit India",
    template: "%s | FormFit India",
  },
  description:
    "Free online image resizer in KB and pixels: resize image to 10 KB, 20 KB, 30 KB, 40 KB, 50 KB, 100 KB, 150 KB, or 200 KB without losing quality. Convert MB to KB, resize JPG/JPEG/PNG/WebP, PAN card, passport photo & SSC/UPSC signatures privately in browser.",
  keywords: [
    "image resizer in kb",
    "resize image in kb",
    "photo resizer in kb",
    "image compressor in kb",
    "reduce image size in kb",
    "compress image to kb",
    "resize image to 20kb",
    "resize image to 50kb",
    "resize image to 100kb",
    "resize image to 200kb",
    "mb to kb image converter",
    "convert mb to kb image",
    "jpg resizer in kb",
    "jpeg compressor in kb",
    "png resizer in kb",
    "webp resizer in kb",
    "passport photo resizer in kb",
    "pan card photo resizer in kb",
    "signature resizer in kb",
    "resize image in kb without losing quality",
    "exact kb image resizer",
    "custom kb image compressor",
    "bulk image resizer in kb",
    "SSC CGL photo signature resizer 20kb to 50kb",
    "UPSC OTR photo signature resizer",
  ],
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
    locale: "en_US",
    alternateLocale: ["en_IN", "en_GB"],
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
    <html lang="en">
      <body className="min-h-screen bg-canvas text-ink antialiased">
        <AgentBridgeProvider>
          {children}
          <AskAiAssistant />
          <ConsentBanner />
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
