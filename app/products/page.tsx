import Link from "next/link"
import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCategoriesWithSearch } from "@/components/products/product-categories-search"
import { StructuredData } from "@/components/StructuredData"
import { generateBreadcrumbSchema, generateWebsiteSchema } from "@/lib/seo-utils"
import { getSiteConfig } from "@/lib/get-site-config"
import { getCategories } from "@/lib/db"

export async function generateMetadata(): Promise<Metadata> {
  const siteConfig = await getSiteConfig()
  const siteName = siteConfig.general.storeName || "Unique Broadband Systems"
  const keywords = [
    "waveguides",
    "couplers",
    "RF components",
    "microwave components",
    "splitters",
    "combiners",
    "terminations",
    "arc detectors",
  ]

  return {
    title: "RF & Microwave Products",
    description:
      "Explore our comprehensive range of RF and microwave components including waveguides, couplers, splitters, combiners, and terminations. Custom solutions for broadcast, military, and SATCOM applications.",
    keywords,
    openGraph: {
      title: `RF & Microwave Products | ${siteName}`,
      description:
        "Explore our comprehensive range of RF and microwave components including waveguides, couplers, splitters, and more.",
      url: "https://uniquesys.com/products",
      images: [{ url: siteConfig.seo.ogImage || "/images/og-image.jpg" }],
    },
    alternates: {
      canonical: "https://uniquesys.com/products",
    },
  }
}

export default async function ProductsPage() {
  const [breadcrumbs, categories] = await Promise.all([
    Promise.resolve(generateBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Products', url: '/products' },
    ])),
    getCategories(),
  ])

  return (
    <div className="min-h-screen flex flex-col">
      <StructuredData data={breadcrumbs} />
      <StructuredData data={generateWebsiteSchema()} />
      
      <Header />
      <main id="main-content" className="flex-1" role="main">
        {/* Page Header */}
        <section className="py-12 bg-secondary/30 border-b border-border">
          <div className="container mx-auto px-4">
            <nav className="text-sm mb-4" aria-label="Breadcrumb">
              <Link href="/" className="text-muted-foreground hover:text-primary">
                Home
              </Link>
              <span className="mx-2 text-muted-foreground" aria-hidden="true">/</span>
              <span className="text-foreground" aria-current="page">Products</span>
            </nav>
            <h1 className="text-3xl lg:text-4xl font-bold">
              Our <span className="text-accent">Products</span>
            </h1>
            <p className="text-muted-foreground mt-2">Explore our comprehensive range of RF and microwave components</p>
          </div>
        </section>

        <ProductCategoriesWithSearch categories={categories} />
      </main>
      <Footer />
    </div>
  )
}
