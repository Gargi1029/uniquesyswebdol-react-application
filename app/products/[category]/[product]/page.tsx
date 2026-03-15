import Link from "next/link"
import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductConfigurator } from "@/components/products/product-configurator"
import { getProductConfig, isConfigurableProduct } from "@/lib/product-config"
import { getCategories, getProductById, getProductBySlug, type Category } from '@/lib/db'

interface ProductDetailPageProps {
  params: Promise<{ category: string; product: string }>
  searchParams: Promise<{ id?: string }>
}

export async function generateMetadata({ params, searchParams }: ProductDetailPageProps): Promise<Metadata> {
  const { category, product } = await params
  const { id } = await searchParams
  const [categories, productData] = await Promise.all([
    getCategories(),
    id ? getProductById(id) : getProductBySlug(product),
  ])

  console.log({productData})
  const categoryData = categories.find((item: Category) => item.slug === category)

  const fallbackTitle = product
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

  const title = productData?.metaTitle || `${productData?.name || fallbackTitle} | ${categoryData?.name || "Products"}`
  const description =
    productData?.metaDescription ||
    productData?.description ||
    `Explore specifications and options for ${productData?.name || fallbackTitle}.`
  const keywords =
    productData?.keywords?.length
      ? productData.keywords
      : [productData?.name || fallbackTitle, categoryData?.name || "RF", "microwave"]

  return {
    title,
    description,
    keywords,
    openGraph: {
      title,
      description,
      url: `https://uniquesys.com/products/${category}/${product}`,
      images: productData?.images?.[0] ? [{ url: productData.images[0] }] : undefined,
    },
    alternates: {
      canonical: `https://uniquesys.com/products/${category}/${product}`,
    },
  }
}

export default async function ProductDetailPage({ params, searchParams }: ProductDetailPageProps) {
  const { category, product } = await params
  const { id } = await searchParams

  const categoryName = category
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
  const productName = product
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")

  const [productDetail, productConfig] = await Promise.all([
    id ? getProductById(id) : getProductBySlug(product),
    Promise.resolve(getProductConfig(product)),
  ])
  const hasConfigurator = isConfigurableProduct(product)

  console.log({productDetail, productConfig, hasConfigurator})

  const displayName = productDetail?.name || productConfig?.name || productName
  const seriesNo = productConfig?.seriesNo

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Page Header */}
        <section className="py-6 sm:py-8 bg-secondary/30 border-b border-border">
          <div className="container mx-auto px-4">
            <nav className="text-xs sm:text-sm mb-3 sm:mb-4 flex flex-wrap items-center gap-2">
              <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-primary">
                Home
              </Link>
              <span className="text-muted-foreground">/</span>
              <Link href="/products" className="inline-flex items-center text-muted-foreground hover:text-primary">
                Products
              </Link>
              <span className="text-muted-foreground">/</span>
              <Link href={`/products/${category}`} className="inline-flex items-center text-muted-foreground hover:text-primary">
                {categoryName}
              </Link>
              <span className="text-muted-foreground">/</span>
              <span className="inline-flex items-center text-foreground">{displayName}</span>
            </nav>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-amber-400">{displayName}</h1>
            {seriesNo && <p className="text-base sm:text-lg text-foreground mt-1">Series No: {seriesNo}</p>}
          </div>
        </section>

        {productDetail ? (
          <ProductConfigurator productDetail={productDetail} productSlug={product} />
        ) : (
          <section className="py-8 sm:py-12">
            <div className="container mx-auto px-4">
              <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-6 sm:p-8 text-center">
                <p className="text-slate-400 mb-4">Configuration options for this product are not yet available.</p>
                <p className="text-sm text-slate-500">
                  Please contact us at{" "}
                  <a href="mailto:sales@uniquesys.com" className="text-amber-400 hover:underline">
                    sales@uniquesys.com
                  </a>{" "}
                  for pricing and availability.
                </p>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
