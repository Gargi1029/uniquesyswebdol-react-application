"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Package, FolderOpen, Search, AlertCircle, Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbSeparator, Lock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ProductTableEnhanced } from "@/components/admin/product-table-enhanced"
import { ProductFormDrawer } from "@/components/admin/product-form-drawer"
import { RoleBadge } from "@/components/admin/role-components"
import { useCan } from "@/hooks/use-admin-role"
import { cn } from "@/lib/utils"

interface Product {
  id: string
  categoryId: string
  name: string
  slug: string
  seriesNo: string
  description: string
  partNumberPrefix: string
  sku: string
  images: string[]
  pricingEnabled: boolean
  metaTitle?: string
  metaDescription?: string
  keywords?: string[]
  configuration: {
    wgSizes: string[]
    materials: string[]
    geometries: string[]
    finishes: string[]
    paints: string[]
  }
  createdAt: string
  updatedAt: string
}

interface Category {
  id: string
  name: string
  slug: string
  description: string
  image: string
  metaTitle?: string
  metaDescription?: string
  keywords?: string[]
  createdAt: string
  updatedAt: string
}

export default function ProductsAdminPageOptimized() {
  const { toast } = useToast()
  const canCreate = useCan("canCreate")
  const canView = useCan("canView")
  
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [showDrawer, setShowDrawer] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
      ])
      const productsData = await productsRes.json()
      const categoriesData = await categoriesRes.json()
      setProducts(productsData || [])
      setCategories(categoriesData || [])
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadData()
  }, [loadData])

  const saveProduct = useCallback(
    async (formData: Partial<Product>) => {
      if (!formData.name || !formData.categoryId) {
        throw new Error("Name and Category are required")
      }

      if (!formData.sku) {
        throw new Error("SKU is required")
      }

      try {
        const productData = editingProduct
          ? {
              ...editingProduct,
              ...formData,
              updatedAt: new Date().toISOString(),
            }
          : {
              ...formData,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }

        const response = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: editingProduct ? "update" : "create",
            product: productData,
          }),
        })

        if (!response.ok) {
          throw new Error("Failed to save product")
        }

        toast({
          title: "Success",
          description: `Product ${editingProduct ? "updated" : "added"} successfully`,
        })

        loadData()
        resetForm()
      } catch (error) {
        throw error
      }
    },
    [editingProduct, loadData, toast]
  )

  const deleteProduct = useCallback(
    async (id: string) => {
      try {
        const response = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "delete", productId: id }),
        })

        if (!response.ok) {
          throw new Error("Failed to delete product")
        }

        toast({
          title: "Success",
          description: "Product deleted successfully",
        })

        loadData()
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete product",
          variant: "destructive",
        })
      }
    },
    [loadData, toast]
  )

  const resetForm = () => {
    setEditingProduct(null)
    setShowDrawer(false)
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setShowDrawer(true)
  }

  const handleAddProduct = () => {
    setEditingProduct(null)
    setShowDrawer(true)
  }

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.seriesNo.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || p.categoryId === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-6 bg-white min-h-screen p-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-sm">
            <span className="text-gray-600 hover:text-black cursor-pointer transition-colors">Admin</span>
            <span className="text-gray-400">/</span>
            <span className="font-semibold text-black">Products</span>
          </nav>

          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Products & Categories</h1>
            <p className="text-gray-600 text-sm mt-1">Manage your complete product catalog</p>
          </div>
        </div>
        
        {/* Role Badge */}
        <RoleBadge />
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="products" className="space-y-6">
        <TabsList className="bg-gray-100 border border-gray-200 rounded-lg p-1">
          <TabsTrigger
            value="products"
            className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded px-4 py-2 text-sm font-medium"
          >
            <Package className="w-4 h-4 mr-2" />
            Products
          </TabsTrigger>
          <TabsTrigger
            value="categories"
            className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded px-4 py-2 text-sm font-medium"
          >
            <FolderOpen className="w-4 h-4 mr-2" />
            Categories
          </TabsTrigger>
        </TabsList>

        {/* PRODUCTS TAB */}
        <TabsContent value="products" className="space-y-6">
          {/* Toolbar */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search & Filter */}
            <div className="flex flex-col gap-3 lg:flex-row lg:gap-4 flex-1">
              {/* Search Input */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Search by name, SKU, or series..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border border-gray-300 rounded-lg bg-white text-sm"
                />
              </div>

              {/* Category Filter */}
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full lg:w-[220px] border border-gray-300 rounded-lg bg-white text-sm">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Add Product Button */}
            <div className="flex items-center gap-2 w-full lg:w-auto">
              <Button
                onClick={handleAddProduct}
                disabled={!canCreate}
                title={!canCreate ? "You don't have permission to create products" : undefined}
                className={cn(
                  "rounded-lg px-4 py-2 font-medium flex items-center gap-2 w-full lg:w-auto justify-center",
                  canCreate
                    ? "bg-black hover:bg-gray-900 text-white cursor-pointer"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                )}
              >
                {!canCreate && <Lock className="w-4 h-4" />}
                {canCreate && <Plus className="w-4 h-4" />}
                {canCreate ? "Add Product" : "No Permission"}
              </Button>
            </div>
          </div>

          {/* Results Stats */}
          <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-900">
                Showing <span className="font-bold">{filteredProducts.length}</span> of{" "}
                <span className="font-bold">{products.length}</span> products
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {selectedCategory !== "all"
                  ? `Filtered by category: ${categories.find((c) => c.id === selectedCategory)?.name}`
                  : "All categories"}
              </p>
            </div>
            <Badge variant="outline" className="text-xs px-3 py-1 border-gray-300 text-gray-700">
              {filteredProducts.length} Results
            </Badge>
          </div>

          {/* Products Table */}
          <Card className="bg-white border border-gray-200 shadow-none">
            <CardHeader className="border-b border-gray-200 pb-4">
              <CardTitle className="text-lg font-semibold text-gray-900">All Products</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ProductTableEnhanced
                products={filteredProducts}
                categories={categories}
                onEdit={handleEditProduct}
                onDelete={deleteProduct}
                isLoading={loading}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* CATEGORIES TAB */}
        <TabsContent value="categories" className="space-y-6">
          <Card className="bg-white border border-gray-200 shadow-none">
            <CardHeader>
              <CardTitle>Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {categories.length === 0 ? (
                  <div className="text-center py-12">
                    <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 text-sm">No categories found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {categories.map((category) => (
                      <div key={category.id} className="border border-gray-200 rounded-lg p-4 hover:border-black transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 text-sm">{category.name}</h3>
                            <p className="text-xs text-gray-500 mt-1">
                              {products.filter((p) => p.categoryId === category.id).length} products
                            </p>
                          </div>
                        </div>
                        {category.image && (
                          <div className="mt-3 h-24 bg-gray-100 rounded overflow-hidden">
                            <img
                              src={category.image}
                              alt={category.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        {category.description && (
                          <p className="text-xs text-gray-600 mt-2 line-clamp-2">{category.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Product Form Drawer */}
      <ProductFormDrawer
        isOpen={showDrawer}
        onOpenChange={setShowDrawer}
        product={editingProduct}
        categories={categories}
        allProducts={products}
        onSave={saveProduct}
      />
    </div>
  )
}
