import type { Metadata } from "next";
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
    default: "FormFit India — Free Photo, Signature & KB Resizer (All Exams & Visas)",
    template: "%s | FormFit India",
  },
  description:
    "Free 100% in-browser photo resizer, signature flattener, left thumb impression, handwritten declaration, and exact-KB compressor for HSC/SSC boards, SSC CGL, UPSC, IBPS/SBI Banking, Railway RRB, NTA NEET/JEE, and US/UK/Schengen visas. Zero uploads.",
  keywords: [
    "HSC SSC board photo resizer",
    "SSC CGL photo signature resizer 20kb to 50kb",
    "IBPS SBI banking photo signature thumb declaration resizer",
    "RRB railway NTPC photo resizer",
    "UPSC OTR photo signature resizer",
    "NTA NEET JEE photo size",
    "140x60 signature resizer",
    "200x230 photo converter",
    "240x240 left thumb impression resizer",
    "800x400 handwritten declaration resizer",
    "US visa photo 2x2 600x600 resizer",
    "UK Schengen visa photo 35x45 mm",
    "compress image under 20kb 50kb online free",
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
  verification: { google: GOOGLE_VERIFICATION, other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined },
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
      </body>
    </html>
  );
}
