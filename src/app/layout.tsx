import type { Metadata } from "next";
import "./globals.css";
import { ConsentBanner } from "@/components/ConsentBanner";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://formfitindia.in";
const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FormFit India — Photo, Signature & KB Resizer (India & Global Visas)",
    template: "%s | FormFit India",
  },
  description:
    "Free in-browser photo resizer, signature flattener, and exact-KB compressor for Indian exams (UPSC, SSC, NTA, IBPS, GATE) and global visas (US 2x2, UK/Schengen 35x45 mm). Zero uploads.",
  keywords: [
    "SSC photo resizer",
    "UPSC photo signature resizer",
    "NTA NEET JEE photo size 20 to 50 kb",
    "140x60 signature resizer",
    "200x230 photo converter",
    "US visa photo 2x2 600x600 resizer",
    "UK Schengen visa photo 35x45 mm",
    "compress image under 20kb 50kb online free",
    "photo resizer no upload",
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
  verification: GOOGLE_VERIFICATION ? { google: GOOGLE_VERIFICATION } : undefined,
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
        {children}
        <ConsentBanner />
      </body>
    </html>
  );
}
