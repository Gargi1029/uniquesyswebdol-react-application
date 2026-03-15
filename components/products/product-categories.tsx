import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight } from "lucide-react"
import { getCategories, getProducts } from "@/lib/db"

export async function ProductCategories() {
  const categories = await getCategories()
  const products = await getProducts()

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <div className="grid gap-8">
          {categories.map((category) => {
            const categoryProducts = products.filter((p) => p.categoryId === category.id)
            return (
              <Card key={category.id} className="bg-card border-border overflow-hidden">
                <CardContent className="p-0">
                  <div className="grid lg:grid-cols-3 gap-6">
                    {/* Category Image */}
                    <div className="relative h-64 lg:h-auto bg-secondary/30">
                      <Image
                        src={category.image || "/placeholder.svg"}
                        alt={category.name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Category Info */}
                    <div className="lg:col-span-2 p-6">
                      <h2 className="text-2xl font-bold mb-2">{category.name}</h2>
                      <p className="text-muted-foreground mb-6">{category.description}</p>

                      {/* Products Grid */}
                      <div className="grid sm:grid-cols-2 gap-3 mb-6">
                        {categoryProducts.slice(0, 6).map((product) => (
                          <Link
                            key={product.slug}
                            href={`/products/${category.slug}/${product.slug}`}
                            className="flex items-center gap-2 p-3 bg-secondary/30 rounded-lg hover:bg-secondary/50 transition-colors group"
                          >
                            <ArrowRight className="h-4 w-4 text-primary group-hover:translate-x-1 transition-transform" />
                            <span className="text-sm font-medium group-hover:text-primary transition-colors">
                              {product.seriesNo ? `S${product.seriesNo} ` : ""}
                              {product.name}
                            </span>
                          </Link>
                        ))}
                      </div>

                      <Link
                        href={`/products/${category.slug}`}
                        className="inline-flex items-center text-primary hover:text-primary/80 font-medium"
                      >
                        View All {category.name} <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
