import type React from "react"
import type { Metadata, Viewport } from "next"
import "./globals.css"
import "./globals-accessibility.css"
import { CartProvider } from "@/contexts/cart-context"
import ReactQueryProvider from "@/src/providers/ReactQueryProvider"
import SkipLinks from "@/src/components/accessibility/SkipLinks"
import { GoogleAnalytics, GoogleTagManager, GTMNoscript } from "@/components/GoogleAnalytics"
import { AnalyticsPageTracker } from "@/components/AnalyticsPageTracker"
import { Suspense } from "react"
import { getSiteConfig } from "@/lib/get-site-config"

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig()
  const siteName = config.general.storeName || "Unique Broadband Systems"
  const title = config.seo.metaTitle || "UBS - Unique Broadband Systems | RF & Microwave Solutions"
  const description =
    config.seo.metaDescription ||
    "Canadian leader in RF/Microwave solutions since 1990. Custom waveguides, couplers, amplifiers, and transmission systems for broadcast, military, SATCOM, and medical applications."
  const keywords = config.seo.keywords?.length
    ? config.seo.keywords
    : ["RF components", "microwave components", "waveguides", "couplers", "SATCOM"]
  const ogImage = config.seo.ogImage || "/images/og-image.jpg"

  return {
    metadataBase: new URL("https://uniquesys.com"),
    title: {
      default: title,
      template: `%s | ${siteName}`,
    },
    description,
    keywords,
    authors: [{ name: siteName }],
    creator: siteName,
    publisher: siteName,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    openGraph: {
      type: "website",
      locale: "en_CA",
      url: "https://uniquesys.com",
      siteName,
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${siteName} - RF & Microwave Solutions`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
      creator: config.seo.twitterHandle || undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: "https://uniquesys.com",
    },
    category: "technology",
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.svg" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* Google Analytics & Tag Manager */}
        <GoogleAnalytics />
        <GoogleTagManager />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <GTMNoscript />
        <SkipLinks />
        <ReactQueryProvider>
          <CartProvider>
            <Suspense fallback={null}>
              <AnalyticsPageTracker />
            </Suspense>
            <div id="main-content" role="main">
              {children}
            </div>
          </CartProvider>
        </ReactQueryProvider>
      </body>
    </html>
  )
}
