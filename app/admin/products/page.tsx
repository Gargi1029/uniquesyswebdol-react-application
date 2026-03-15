"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Edit2, Trash2, Package, Search, Filter, Tag, FolderOpen, Image as ImageIcon, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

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

export default function ProductsAdminPage() {
  const { toast } = useToast()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showAddCategoryDialog, setShowAddCategoryDialog] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [formData, setFormData] = useState<Partial<Product>>({
    name: "",
    slug: "",
    seriesNo: "",
    description: "",
    partNumberPrefix: "",
    sku: "",
    images: [],
    pricingEnabled: false,
    metaTitle: "",
    metaDescription: "",
    keywords: [],
    configuration: {
      wgSizes: [],
      materials: [],
      geometries: [],
      finishes: [],
      paints: []
    }
  })
  const [categoryFormData, setCategoryFormData] = useState<Partial<Category>>({
    name: "",
    slug: "",
    description: "",
    image: "",
    metaTitle: "",
    metaDescription: "",
    keywords: []
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetch('/api/admin/products'),
        fetch('/api/admin/categories')
      ])
      const productsData = await productsRes.json()
      const categoriesData = await categoriesRes.json()
      setProducts(productsData || [])
      setCategories(categoriesData || [])
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadData()
  }, [loadData])

  const saveProduct = async () => {
    if (!formData.name || !formData.categoryId) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      })
      return
    }

    try {
      const productData = editingProduct 
        ? { ...editingProduct, ...formData, updatedAt: new Date().toISOString() }
        : { 
            ...formData, 
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }

      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: editingProduct ? 'update' : 'create',
          product: productData 
        })
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: `Product ${editingProduct ? 'updated' : 'added'} successfully`
        })
        loadData()
        resetForm()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save product",
        variant: "destructive"
      })
    }
  }

  const deleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return

    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', productId: id })
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Product deleted successfully"
        })
        loadData()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete product",
        variant: "destructive"
      })
    }
  }

  const saveCategory = async () => {
    if (!categoryFormData.name) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      })
      return
    }

    try {
      const categoryData = editingCategory 
        ? { ...editingCategory, ...categoryFormData, updatedAt: new Date().toISOString() }
        : { 
            ...categoryFormData, 
            id: crypto.randomUUID(),
            slug: categoryFormData.name?.toLowerCase().replace(/\s+/g, '-') || "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }

      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: editingCategory ? 'update' : 'create',
          category: categoryData 
        })
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: `Category ${editingCategory ? 'updated' : 'added'} successfully`
        })
        loadData()
        resetCategoryForm()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save category",
        variant: "destructive"
      })
    }
  }

  const deleteCategory = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category? All products in this category will be affected.")) return

    try {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', categoryId: id })
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Category deleted successfully"
        })
        loadData()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete category",
        variant: "destructive"
      })
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      seriesNo: "",
      description: "",
      partNumberPrefix: "",
      sku: "",
      images: [],
      pricingEnabled: false,
      metaTitle: "",
      metaDescription: "",
      keywords: [],
      configuration: {
        wgSizes: [],
        materials: [],
        geometries: [],
        finishes: [],
        paints: []
      }
    })
    setEditingProduct(null)
    setShowAddDialog(false)
  }

  const resetCategoryForm = () => {
    setCategoryFormData({
      name: "",
      slug: "",
      description: "",
      image: "",
      metaTitle: "",
      metaDescription: "",
      keywords: []
    })
    setEditingCategory(null)
    setShowAddCategoryDialog(false)
  }

  const startEditProduct = (product: Product) => {
    setEditingProduct(product)
    setFormData(product)
    setShowAddDialog(true)
  }

  const startEditCategory = (category: Category) => {
    setEditingCategory(category)
    setCategoryFormData(category)
    setShowAddCategoryDialog(true)
  }

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         p.seriesNo.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || p.categoryId === selectedCategory
    return matchesSearch && matchesCategory
  })

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || "Unknown"
  }

  return (
    <div className="space-y-6 bg-white min-h-screen p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Products & Categories</h1>
          <p className="text-gray-600 mt-1">Manage your product catalog and categories</p>
        </div>
      </div>

      <Tabs defaultValue="products" className="space-y-6">
        <TabsList className="bg-gray-100">
          <TabsTrigger value="products" className="data-[state=active]:bg-white">
            <Package className="w-4 h-4 mr-2" />
            Products
          </TabsTrigger>
          <TabsTrigger value="categories" className="data-[state=active]:bg-white">
            <FolderOpen className="w-4 h-4 mr-2" />
            Categories
          </TabsTrigger>
        </TabsList>

        {/* Products Tab */}
        <TabsContent value="products" className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="flex-1 relative max-w-md">
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[200px] bg-white">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              size="sm"
              onClick={() => setShowAddDialog(true)}
              className="bg-black hover:bg-gray-800 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </div>

          <Card className="bg-white border border-gray-200 shadow-none">
            <CardHeader>
              <CardTitle>All Products ({filteredProducts.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
                  <p className="text-gray-600 mt-4">Loading products...</p>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-12 text-gray-600">
                  <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p>No products found</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-md border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-b border-border bg-muted/40 hover:bg-muted/40">
                        <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Series No</TableHead>
                        <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">SKU</TableHead>
                        <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Product Name</TableHead>
                        <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Category</TableHead>
                        <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Pricing</TableHead>
                        <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Images</TableHead>
                        <TableHead className="px-6 py-3 text-right text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProducts.map((product) => (
                        <TableRow key={product.id} className="border-b border-border/60 odd:bg-muted/20 hover:bg-accent/40">
                          <TableCell className="px-6 py-4 font-mono text-sm">{product.seriesNo}</TableCell>
                          <TableCell className="px-6 py-4 font-mono text-sm">{product.sku}</TableCell>
                          <TableCell className="px-6 py-4 font-medium">{product.name}</TableCell>
                          <TableCell className="px-6 py-4">
                            <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs font-medium">
                              {getCategoryName(product.categoryId)}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-6 py-4">
                            <Badge variant={product.pricingEnabled ? "default" : "secondary"} className="rounded-full px-2.5 py-0.5 text-xs font-medium">
                              {product.pricingEnabled ? "Enabled" : "Disabled"}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-6 py-4">
                            <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs font-medium">
                              {product.images?.length || 0} images
                            </Badge>
                          </TableCell>
                          <TableCell className="px-6 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => startEditProduct(product)}
                                className="h-8 w-8 rounded-full"
                                aria-label={`Edit ${product.name}`}
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteProduct(product.id)}
                                className="h-8 w-8 rounded-full text-red-600 hover:text-red-700 hover:bg-red-50"
                                aria-label={`Delete ${product.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">Manage product categories</p>
            <Button
              size="sm"
              onClick={() => setShowAddCategoryDialog(true)}
              className="bg-black hover:bg-gray-800 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Category
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Card key={category.id} className="bg-white border border-gray-200 overflow-hidden">
                <div className="aspect-video bg-gray-100 relative">
                  {category.image ? (
                    <img 
                      src={category.image} 
                      alt={category.name} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        console.warn(`Failed to load category image for ${category.name}`);
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FolderOpen className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{category.name}</CardTitle>
                  <p className="text-sm text-gray-600 line-clamp-2">{category.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="bg-gray-100">
                      {products.filter(p => p.categoryId === category.id).length} products
                    </Badge>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => startEditCategory(category)}
                        className="h-8 w-8"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteCategory(category.id)}
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Product Dialog */}
      <Dialog open={showAddDialog || editingProduct !== null} onOpenChange={(open) => {
        if (!open) resetForm()
      }}>
        <DialogContent className="max-w-3xl bg-white max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <Card className="border border-border shadow-none">
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Product Name *</Label>
                    <Input 
                      className="bg-white h-9 text-sm" 
                      placeholder="Waveguide Spacers and Shims" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Category *</Label>
                    <Select value={formData.categoryId} onValueChange={(value) => setFormData({...formData, categoryId: value})}>
                      <SelectTrigger className="bg-white h-9 text-sm">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Series No</Label>
                    <Input 
                      className="bg-white h-9 text-sm" 
                      placeholder="108" 
                      value={formData.seriesNo}
                      onChange={(e) => setFormData({...formData, seriesNo: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>SKU</Label>
                    <Input 
                      className="bg-white h-9 text-sm" 
                      placeholder="108" 
                      value={formData.sku}
                      onChange={(e) => setFormData({...formData, sku: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Part Number Prefix</Label>
                    <Input 
                      className="bg-white h-9 text-sm" 
                      placeholder="108" 
                      value={formData.partNumberPrefix}
                      onChange={(e) => setFormData({...formData, partNumberPrefix: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea 
                    className="bg-white text-sm" 
                    rows={3} 
                    placeholder="Product description" 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border shadow-none">
              <CardHeader className="pb-4">
                <CardTitle className="text-base">SEO Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>SEO Meta Title</Label>
                  <Input
                    className="bg-white h-9 text-sm"
                    placeholder="Custom title for search engines"
                    value={formData.metaTitle || ""}
                    onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>SEO Meta Description</Label>
                  <Textarea
                    className="bg-white text-sm"
                    rows={3}
                    placeholder="Custom description for search engines"
                    value={formData.metaDescription || ""}
                    onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>SEO Keywords (comma-separated)</Label>
                  <Input
                    className="bg-white h-9 text-sm"
                    placeholder="rf components, waveguides, microwave"
                    value={formData.keywords?.join(", ") || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        keywords: e.target.value
                          .split(",")
                          .map((keyword) => keyword.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <Label>Configuration</Label>
              <Card className="bg-muted/30 border-border shadow-none">
                <CardContent className="pt-4 space-y-3">
                  <div className="space-y-2">
                    <Label className="text-sm">WG Sizes (comma-separated)</Label>
                    <Input 
                      className="bg-white h-9 text-sm" 
                      placeholder="WR90/WG16, WR137/WG15" 
                      value={formData.configuration?.wgSizes?.join(', ') || ''}
                      onChange={(e) => setFormData({
                        ...formData, 
                        configuration: {
                          ...formData.configuration!,
                          wgSizes: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                        }
                      })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-sm">Materials</Label>
                      <Input 
                        className="bg-white h-9 text-sm" 
                        placeholder="ALUMINUM, BRASS" 
                        value={formData.configuration?.materials?.join(', ') || ''}
                        onChange={(e) => setFormData({
                          ...formData, 
                          configuration: {
                            ...formData.configuration!,
                            materials: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                          }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm">Geometries</Label>
                      <Input 
                        className="bg-white h-9 text-sm" 
                        placeholder="COVER, STRAIGHT" 
                        value={formData.configuration?.geometries?.join(', ') || ''}
                        onChange={(e) => setFormData({
                          ...formData, 
                          configuration: {
                            ...formData.configuration!,
                            geometries: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                          }
                        })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-sm">Finishes</Label>
                      <Input 
                        className="bg-white h-9 text-sm" 
                        placeholder="NICKEL, GOLD" 
                        value={formData.configuration?.finishes?.join(', ') || ''}
                        onChange={(e) => setFormData({
                          ...formData, 
                          configuration: {
                            ...formData.configuration!,
                            finishes: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                          }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm">Paints</Label>
                      <Input 
                        className="bg-white h-9 text-sm" 
                        placeholder="NONE, BLACK" 
                        value={formData.configuration?.paints?.join(', ') || ''}
                        onChange={(e) => setFormData({
                          ...formData, 
                          configuration: {
                            ...formData.configuration!,
                            paints: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                          }
                        })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox 
                id="pricing" 
                checked={formData.pricingEnabled}
                onCheckedChange={(checked) => setFormData({...formData, pricingEnabled: checked as boolean})}
              />
              <Label htmlFor="pricing" className="cursor-pointer">Enable pricing for this product</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>
              Cancel
            </Button>
            <Button className="bg-black text-white hover:bg-gray-800" onClick={saveProduct}>
              Save Product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Category Dialog */}
      <Dialog open={showAddCategoryDialog || editingCategory !== null} onOpenChange={(open) => {
        if (!open) resetCategoryForm()
      }}>
        <DialogContent className="max-w-2xl bg-white">
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'Edit Category' : 'Add New Category'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Category Name *</Label>
              <Input 
                className="bg-white h-9 text-sm" 
                placeholder="Waveguides" 
                value={categoryFormData.name}
                onChange={(e) => setCategoryFormData({
                  ...categoryFormData, 
                  name: e.target.value,
                  slug: e.target.value.toLowerCase().replace(/\s+/g, '-')
                })}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea 
                className="bg-white text-sm" 
                rows={3} 
                placeholder="Category description" 
                value={categoryFormData.description}
                onChange={(e) => setCategoryFormData({...categoryFormData, description: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>SEO Meta Title</Label>
              <Input
                className="bg-white h-9 text-sm"
                placeholder="Custom title for search engines"
                value={categoryFormData.metaTitle || ""}
                onChange={(e) => setCategoryFormData({ ...categoryFormData, metaTitle: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>SEO Meta Description</Label>
              <Textarea
                className="bg-white text-sm"
                rows={3}
                placeholder="Custom description for search engines"
                value={categoryFormData.metaDescription || ""}
                onChange={(e) => setCategoryFormData({ ...categoryFormData, metaDescription: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>SEO Keywords (comma-separated)</Label>
              <Input
                className="bg-white h-9 text-sm"
                placeholder="waveguides, rf, microwave"
                value={categoryFormData.keywords?.join(", ") || ""}
                onChange={(e) =>
                  setCategoryFormData({
                    ...categoryFormData,
                    keywords: e.target.value
                      .split(",")
                      .map((keyword) => keyword.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Image URL</Label>
              <Input 
                className="bg-white h-9 text-sm" 
                placeholder="/images/categories/category.jpg" 
                value={categoryFormData.image}
                onChange={(e) => setCategoryFormData({...categoryFormData, image: e.target.value})}
              />
              {categoryFormData.image && (
                <div className="mt-2 relative w-full aspect-video bg-gray-100 rounded overflow-hidden">
                  <img 
                    src={categoryFormData.image} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      console.warn('Failed to load category preview image');
                      e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23e5e7eb' width='100' height='100'/%3E%3C/svg%3E";
                    }}
                  />
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetCategoryForm}>
              Cancel
            </Button>
            <Button className="bg-black text-white hover:bg-gray-800" onClick={saveCategory}>
              Save Category
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
