import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AgentBridgeProvider } from "@/components/ai/AgentBridgeContext";
import { AskAiAssistant } from "@/components/ai/AskAiAssistant";
import { ConsentBanner } from "@/components/ConsentBanner";
import { CloudWatchRum } from "@/components/CloudWatchRum";
import { JsonLd } from "@/components/JsonLd";
import { organizationJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;
const BING_VERIFICATION = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || undefined;
const YANDEX_VERIFICATION = process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION || undefined;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080D15",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "FormFit India",
  category: "Utilities",
  authors: [{ name: "FormFit India", url: SITE_URL }],
  creator: "FormFit India",
  publisher: "FormFit India",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  title: {
    default: "FormFit India - Free Photo & Signature Tools",
    template: "%s | FormFit India",
  },
  description:
    "Resize photos and signatures, compress images to exact KB limits, and prepare Indian exam & visa uploads privately in your browser.",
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
    ...(YANDEX_VERIFICATION ? { yandex: YANDEX_VERIFICATION } : {}),
    ...(BING_VERIFICATION
      ? {
          other: {
            "msvalidate.01": BING_VERIFICATION,
          },
        }
      : {}),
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
        <JsonLd data={organizationJsonLd()} />
        <AgentBridgeProvider>
          {children}
          <AskAiAssistant />
          <ConsentBanner />
          <CloudWatchRum />
        </AgentBridgeProvider>
      </body>
    </html>
  );
}
