'use client'

import { useMemo, useState, useCallback } from 'react'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Search, X } from 'lucide-react'
import { ProductImage } from '@/components/products/product-image'

interface CategoryProduct {
  id: string
  name: string
  slug: string
  seriesNo?: string
  image?: string
}

interface CategoryProductsSearchProps {
  categorySlug: string
  products: CategoryProduct[]
}

export function CategoryProductsSearch({ categorySlug, products }: CategoryProductsSearchProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products

    const query = searchQuery.toLowerCase()
    return products.filter((product) => {
      return (
        product.name.toLowerCase().includes(query) ||
        product.slug.toLowerCase().includes(query) ||
        product.seriesNo?.toLowerCase().includes(query)
      )
    })
  }, [products, searchQuery])

  const handleClearSearch = useCallback(() => {
    setSearchQuery('')
  }, [])

  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        {/* Search Box */}
        <div className="mb-10 max-w-3xl mx-auto">
          <div className="relative mb-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
            <Input
              type="text"
              placeholder="Search products in this category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-10 py-3 text-base border-2 border-border focus:border-primary transition-colors h-12"
            />
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Clear search"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Showing <span className="font-semibold text-primary">{filteredProducts.length}</span> of{' '}
            <span className="font-semibold text-primary">{products.length}</span> products
          </p>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No products found for &quot;{searchQuery}&quot;</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {filteredProducts.map((product) => (
              <Link key={product.id} href={`/products/${categorySlug}/${product.slug}?id=${encodeURIComponent(product.id)}`} className="group">
                <div className="bg-gradient-to-b from-[#4a9cd4] to-[#2d7ab8] rounded-lg overflow-hidden hover:from-[#5aacee] hover:to-[#3d8ac8] transition-all shadow-lg">
                  {/* Product Title */}
                  <div className="px-4 py-3 text-center">
                    <h3 className="text-yellow-400 font-semibold text-sm leading-tight">
                      {product.seriesNo ? `S${product.seriesNo} ` : ''}
                      {product.name}
                    </h3>
                  </div>

                  {/* Product Image */}
                  <div className="relative h-40 bg-gradient-to-b from-[#5ab0e0] to-[#3a90c0]">
                    <ProductImage
                      src={
                        product.image ||
                        `/placeholder.svg?height=160&width=200&query=${encodeURIComponent(product.name + ' waveguide component') || '/placeholder.svg'}`
                      }
                      alt={product.name}
                      productName={product.name}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
