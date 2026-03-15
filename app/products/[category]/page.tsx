import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { getCategoryBySlug, couplersPageProducts, waveguideIndexProducts } from "@/lib/product-config"
import { getCategories, getProducts, getProductsByCategory } from "@/lib/db"
import { CategoryProductsSearch } from "@/components/products/category-products-search"

interface CategoryPageProps {
  params: Promise<{ category: string }>
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params
  const [categories, products] = await Promise.all([getCategories(), getProducts()])
  const categoryData = categories.find((item) => item.slug === category)

  if (!categoryData) {
    return {
      title: "Product Category",
      description: "Explore RF and microwave product categories.",
    }
  }

  const productCount = products.filter((item) => item.categoryId === categoryData.id).length
  const title = categoryData.metaTitle || `${categoryData.name} Products`
  const description =
    categoryData.metaDescription ||
    categoryData.description ||
    `Explore ${categoryData.name} products from Unique Broadband Systems.`
  const keywords =
    categoryData.keywords?.length ? categoryData.keywords : [categoryData.name, "RF components", "microwave"]

  return {
    title,
    description,
    keywords,
    openGraph: {
      title,
      description,
      url: `https://uniquesys.com/products/${category}`,
      images: categoryData.image ? [{ url: categoryData.image }] : undefined,
    },
    alternates: {
      canonical: `https://uniquesys.com/products/${category}`,
    },
    other: {
      "products:count": String(productCount),
    },
  }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params

  // Fetch category and its products from DB (Shopify or local JSON)
  const [categories, allProducts] = await Promise.all([getCategories(), getProductsByCategory(category)])
  const dbCategory = categories.find((c) => c.slug === category)

  // Fall back to static config if category not found in DB
  const staticCategory = getCategoryBySlug(category)
  if (!dbCategory && !staticCategory) {
    notFound()
  }

  const categoryData = dbCategory ?? { name: staticCategory!.name, slug: staticCategory!.slug }

  // Products from DB filtered by this category's id; fall back to static config products
  const dbProducts = dbCategory
    ? allProducts.filter((p) => p.categoryId === dbCategory.id)
    : []

  const staticProducts = category === "couplers" ? couplersPageProducts : (staticCategory?.products ?? [])
  const displayProducts = dbProducts.length > 0 ? dbProducts : staticProducts

  console.log({category, displayProducts})

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-[#1a1f2e]">
        {/* Breadcrumb */}
        <div className="bg-gradient-to-b from-[#2a3a5a] to-[#1a1f2e] py-4 border-b border-border/50">
          <div className="container mx-auto px-4">
            <nav className="text-sm">
              <Link href="/" className="text-muted-foreground hover:text-primary">
                Home
              </Link>
              <span className="mx-2 text-muted-foreground">/</span>
              <span className="text-foreground">{categoryData.name}</span>
            </nav>
          </div>
        </div>

        <CategoryProductsSearch categorySlug={category} products={displayProducts} />

        {/* Waveguide Index Section - for waveguides category */}
        {category === "waveguides" && (
          <section className="py-12 border-t border-border/30">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto">
                <p className="text-foreground/90 text-justify mb-6 leading-relaxed">
                  UBS stocks rectangular waveguide raw materials in sizes ranging from WR-28 to WR-650. UBS is also able
                  to manufacture products from other industry standard waveguide sizes upon request.
                </p>
                <p className="text-foreground/90 text-justify mb-6 leading-relaxed">
                  In addition to the standard line of waveguide products offered in this catalogue, UBS also is a
                  supplier of OEM products to the military and commercial communications industry. UBS has the
                  experienced staff and the resources to develop and manufacture waveguide components specific to your
                  OEM application.
                </p>
                <p className="text-foreground/90 text-justify mb-8 leading-relaxed">
                  The maximum length of rigid waveguide is 6', 2' for flexible waveguide and 4' for flexible twistable
                  waveguide. Large sections manufactured from copper should be avoided. Instead use bronze for
                  additional strength. It is strongly recommended that a single large complex section be constructed by
                  specifying several smaller and less complicated sections for assembly by the user on site.
                </p>

                {/* Product Links Grid */}
                <div className="grid md:grid-cols-2 gap-x-12 gap-y-1">
                  <div className="space-y-1">
                    {waveguideIndexProducts.slice(0, Math.ceil(waveguideIndexProducts.length / 2)).map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/waveguides/${product.slug}`}
                        className="block text-yellow-400 hover:text-yellow-300 hover:underline text-sm py-0.5"
                      >
                        {product.seriesNo ? `S${product.seriesNo} ` : ""}
                        {product.name}
                      </Link>
                    ))}
                  </div>
                  <div className="space-y-1">
                    {waveguideIndexProducts.slice(Math.ceil(waveguideIndexProducts.length / 2)).map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/waveguides/${product.slug}`}
                        className="block text-yellow-400 hover:text-yellow-300 hover:underline text-sm py-0.5"
                      >
                        {product.seriesNo ? `S${product.seriesNo} ` : ""}
                        {product.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
