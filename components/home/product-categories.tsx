import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen, ArrowRight } from "lucide-react"
import { getCategories } from "@/lib/db"

const poweredComponents = [
  {
    name: "Systems",
    slug: "systems",
    description: "Ku Band, X-Band, C-band, L/S Band, Indoor / Outdoor...",
    image: "/high-power-amplifier-cabinet-system.jpg",
  },
  {
    name: "Modules",
    slug: "modules",
    description: "Arc Detectors, Line Adapters, Directional Couplers, Combiners...",
    image: "/x-band-rf-module-top-view.jpg",
  },
]

export async function ProductCategories() {
  const passiveComponents = await getCategories()

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-secondary/10">
      <div className="container mx-auto px-4">
        {/* Company Header */}
        <div className="text-center mb-10 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">
            Unique <span className="text-accent">Broadband System</span>
          </h2>
          <p className="text-muted-foreground">A DOL COMPANY</p>
        </div>

        <div className="flex justify-center mb-12 sm:mb-16">
          <Link
            href="/products/waveguides"
            className="group flex items-center gap-3 sm:gap-4 bg-card hover:bg-secondary/50 border border-border hover:border-primary/50 rounded-xl px-5 sm:px-8 py-3 sm:py-4 shadow-sm hover:shadow-md transition-all duration-300"
          >
            <div className="p-2 rounded-lg bg-secondary/50 group-hover:bg-primary/10 transition-colors">
              <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-foreground group-hover:text-primary transition-colors" />
            </div>
            <span className="text-base sm:text-xl font-bold text-accent">FULL WAVEGUIDE CATALOG</span>
            <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
          </Link>
        </div>

        <div className="mb-12 sm:mb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {passiveComponents.map((product) => (
              <Link key={product.name} href={`/products/${product.slug}`} className="group">
                <Card className="bg-card border-border hover:border-primary/50 transition-all duration-300 h-full overflow-hidden hover:shadow-lg hover:-translate-y-1">
                  <CardContent className="p-4 sm:p-5 flex flex-col h-full gap-3">
                    <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-secondary/30">
                      <img
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        className="absolute inset-0 w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-base sm:text-lg group-hover:text-primary transition-colors line-clamp-2">
                      {product.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-2 line-clamp-2">
                      {product.description}
                      </p>
                    </div>
                    <div className="mt-auto pt-2">
                      <div className="flex items-center justify-between text-sm font-semibold text-accent">
                        <span>Explore category</span>
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex justify-center mb-12 sm:mb-16">
          <Link href="/products/arc-detectors" className="block w-full max-w-3xl group">
            <Card className="bg-card border-border hover:border-primary/50 transition-all duration-300 overflow-hidden hover:shadow-lg">
              <CardContent className="p-0 sm:flex">
                <div className="relative aspect-[16/10] sm:aspect-auto sm:w-1/2 bg-secondary/30">
                  <img
                    src="/arc-detector-waveguide-components.jpg"
                    alt="Arc Detectors"
                    className="absolute inset-0 w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5 sm:p-6 flex flex-col justify-center gap-2">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Featured</p>
                  <h3 className="text-xl sm:text-2xl font-bold">Arc Detectors</h3>
                  <p className="text-sm text-muted-foreground">
                    High-performance arc detection systems for waveguide protection.
                  </p>
                  <div className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-accent">
                    View product line
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div>
          <div className="mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2">
              Powered <span className="text-accent">Components</span>
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              High-power amplifiers and signal processing systems
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {poweredComponents.map((product) => (
              <Link key={product.name} href={`/products/${product.slug}`} className="group">
                <Card className="bg-card border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                  <CardContent className="p-4 sm:p-5">
                    <div className="relative aspect-[4/3] mb-3 sm:mb-4 rounded-lg overflow-hidden bg-secondary/30">
                      <img
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        className="absolute inset-0 w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <h3 className="font-semibold text-base sm:text-lg group-hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-2 line-clamp-2">
                      {product.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
