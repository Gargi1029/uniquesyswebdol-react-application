'use client'

import { useEffect, useMemo, useState, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ArrowRight, Search, X } from 'lucide-react'

interface Product {
  id: string
  categoryId: string
  name: string
  slug: string
  seriesNo?: string
  description?: string
  partNumberPrefix?: string
  images: string[]
  sku?: string
}

interface Category {
  id: string
  name: string
  slug: string
}

export function ProductSearch() {
  const [searchQuery, setSearchQuery] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true)
        const [catsResponse, prodsResponse] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/products'),
        ])

        if (!catsResponse.ok || !prodsResponse.ok) {
          return
        }

        const catsData = await catsResponse.json()
        const prodsData = await prodsResponse.json()

        setCategories(Array.isArray(catsData) ? catsData : [])
        setProducts(Array.isArray(prodsData) ? prodsData : [])
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  const categoryMap = useMemo(() => {
    return new Map(categories.map((cat) => [cat.id, cat]))
  }, [categories])

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return []

    const query = searchQuery.toLowerCase()
    return products.filter((product) => {
      const category = categoryMap.get(product.categoryId)
      return (
        product.name.toLowerCase().includes(query) ||
        product.slug.toLowerCase().includes(query) ||
        product.seriesNo?.toLowerCase().includes(query) ||
        product.sku?.toLowerCase().includes(query) ||
        product.partNumberPrefix?.toLowerCase().includes(query) ||
        category?.name.toLowerCase().includes(query)
      )
    })
  }, [products, searchQuery, categoryMap])

  const handleClearSearch = useCallback(() => {
    setSearchQuery('')
  }, [])

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto mb-10">
          <div className="relative mb-3">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
            <Input
              type="text"
              placeholder="Search all products, series, SKUs, or part numbers..."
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
            {searchQuery.trim()
              ? `Found ${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`
              : 'Start typing to search across all products'}
          </p>
        </div>

        {!searchQuery.trim() && categories.length > 0 && (
          <div className="max-w-5xl mx-auto mb-12">
            <h2 className="text-lg font-semibold mb-4 text-center">Browse by Category</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/products/${category.slug}`}
                  className="px-4 py-2 rounded-full border border-border text-sm text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading search...</div>
        ) : searchQuery.trim() ? (
          filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No products found for "{searchQuery}"</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {filteredProducts.map((product) => {
                const category = categoryMap.get(product.categoryId)
                const categorySlug = category?.slug || 'products'

                return (
                  <Link key={product.id} href={`/products/${categorySlug}/${product.slug}`} className="group h-full">
                    <Card className="h-full border border-border/60 hover:border-primary/60 hover:shadow-lg transition-all overflow-hidden">
                      <CardContent className="p-0 h-full flex flex-col">
                        <div className="relative h-44 bg-secondary/30">
                          {product.images && product.images.length > 0 ? (
                            <Image
                              src={product.images[0]}
                              alt={product.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Search className="h-10 w-10 text-muted-foreground/40" />
                            </div>
                          )}
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div className="mb-3">
                            {category && (
                              <p className="text-xs text-muted-foreground mb-1">{category.name}</p>
                            )}
                            <h3 className="text-base font-semibold group-hover:text-primary transition-colors line-clamp-2">
                              {product.seriesNo ? `S${product.seriesNo} ` : ''}{product.name}
                            </h3>
                          </div>

                          <div className="space-y-2">
                            {product.sku && (
                              <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>
                            )}
                            {product.partNumberPrefix && (
                              <p className="text-xs text-muted-foreground">Part: {product.partNumberPrefix}</p>
                            )}
                          </div>

                          <div className="mt-4 flex items-center text-primary text-sm font-semibold">
                            View Details
                            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
          )
        ) : null}
      </div>
    </section>
  )
}
