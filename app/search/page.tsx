import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductSearch } from "@/components/search/product-search"

export const metadata: Metadata = {
  title: "Search Products",
  description: "Search across all RF and microwave products, series, SKUs, and part numbers.",
  openGraph: {
    title: "Search Products | Unique Broadband Systems",
    description: "Search across all RF and microwave products, series, SKUs, and part numbers.",
    url: "https://uniquesys.com/search",
  },
  alternates: {
    canonical: "https://uniquesys.com/search",
  },
}

export default function SearchPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="py-10 bg-secondary/30 border-b border-border">
          <div className="container mx-auto px-4">
            <nav className="text-sm mb-4" aria-label="Breadcrumb">
              <Link href="/" className="text-muted-foreground hover:text-primary">
                Home
              </Link>
              <span className="mx-2 text-muted-foreground" aria-hidden="true">/</span>
              <span className="text-foreground" aria-current="page">Search</span>
            </nav>
            <h1 className="text-3xl lg:text-4xl font-bold">
              Search <span className="text-accent">Products</span>
            </h1>
            <p className="text-muted-foreground mt-2">
              Find products quickly by name, series, SKU, or part number
            </p>
          </div>
        </section>

        <ProductSearch />
      </main>
      <Footer />
    </div>
  )
}
