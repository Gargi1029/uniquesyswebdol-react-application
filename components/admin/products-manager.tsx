'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Trash2, Edit2, Plus, X } from 'lucide-react'

interface Product {
  id: string
  categoryId: string
  name: string
  slug: string
  seriesNo: string
  description: string
  partNumberPrefix: string
  images: string[]
  glbModel?: string
  pricingEnabled: boolean
  sku?: string
  geometryType?: string;
  createdAt: string
  updatedAt: string
}

interface Category {
  id: string
  name: string
  slug: string
  description: string
  image: string
  createdAt: string
  updatedAt: string
}

export function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  // Order categories as requested
  const orderedCategoryNames = [
    "Waveguides",
    "Couplers",
    "Splitter Combiners",
    "Waveguide Terminations",
    "Arc Detectors",
  ];
  const orderedCategories = categories.slice().sort((a, b) => {
    const aIdx = orderedCategoryNames.findIndex((n) => a.name.toLowerCase().includes(n.toLowerCase()))
    const bIdx = orderedCategoryNames.findIndex((n) => b.name.toLowerCase().includes(n.toLowerCase()))
    return aIdx - bIdx;
  });
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Product | null>(null)
  const [message, setMessage] = useState('')
  const [glbDeleting, setGlbDeleting] = useState(false)

  const [formData, setFormData] = useState<Product>({
    name: '',
    seriesNo: '',
    sku: '',
    categoryId: '',
    description: '',
    partNumberPrefix: '',
    glbModel: '',
    pricingEnabled: false,
    geometryType: '',
  })

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [glbFile, setGlbFile] = useState<File | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      setLoading(true)
      const [productsRes, categoriesRes] = await Promise.all([
        fetch('/api/admin/products'),
        fetch('/api/categories'),
      ])

      if (!productsRes.ok || !categoriesRes.ok) throw new Error('Failed to load data')

      const productsData = await productsRes.json()
      const categoriesData = await categoriesRes.json()

      setProducts(Array.isArray(productsData) ? productsData : [])
      setCategories(Array.isArray(categoriesData) ? categoriesData : [])
    } catch (error) {
      setMessage(`Error loading data: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    if (!formData.name || !formData.categoryId) {
      setMessage('Name and Category are required')
      return
    }

    try {
      const url = editing
        ? `/api/admin/products/${editing.id}`
        : '/api/admin/products'
      const method = editing ? 'PUT' : 'POST'

      // Upload images if provided
      let imageUrl = editing?.images?.[0] || ''
      if (imageFile) {
        const formDataImg = new FormData()
        formDataImg.append('file', imageFile)
        formDataImg.append('kind', 'image')
        const uploadRes = await fetch('/api/admin/media/upload', {
          method: 'POST',
          body: formDataImg,
        })
        if (uploadRes.ok) {
          const data = await uploadRes.json()
          imageUrl = data.variants?.desktop || data.webpUrl || data.originalUrl
        }
      }

      // Upload GLB if provided
      let glbUrl = formData.glbModel
      if (glbFile) {
        const formDataGlb = new FormData()
        formDataGlb.append('file', glbFile)
        formDataGlb.append('kind', 'document')
        const uploadRes = await fetch('/api/admin/media/upload', {
          method: 'POST',
          body: formDataGlb,
        })
        if (uploadRes.ok) {
          const data = await uploadRes.json()
          glbUrl = data.originalUrl
        }
      }

      const payload = {
        ...formData,
        slug: formData.name.toLowerCase().replace(/\s+/g, '-'),
        images: imageUrl ? [imageUrl] : editing?.images || [],
        glbModel: glbUrl,
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) throw new Error('Failed to save product')

      setMessage('Product saved successfully!')
      setEditing(null)
      setFormData({
        name: '',
        seriesNo: '',
        sku: '',
        categoryId: '',
        description: '',
        partNumberPrefix: '',
        glbModel: '',
        pricingEnabled: false,
        geometryType: '',
      })
      setImageFile(null)
      setGlbFile(null)
      await loadData()
    } catch (error) {
      setMessage(`Error saving product: ${error}`)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this product?')) return
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      setMessage('Product deleted!')
      await loadData()
    } catch (error) {
      setMessage(`Error: ${error}`)
    }
  }

  async function handleGLBDelete() {
    if (!formData.glbModel || !editing?.id) return
    
    if (!confirm('Are you sure you want to remove this GLB file?')) return
    
    setGlbDeleting(true)
    try {
      await fetch('/api/admin/media/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: formData.glbModel }),
      })
      setFormData({ ...formData, glbModel: '' })
      setGlbFile(null)
      setMessage('GLB file removed')
    } catch (error) {
      console.error('Error deleting GLB:', error)
      setFormData({ ...formData, glbModel: '' })
    } finally {
      setGlbDeleting(false)
    }
  }

  const [search, setSearch] = useState("");
  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku?.toLowerCase().includes(search.toLowerCase()) ||
      product.seriesNo?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="text-center py-8">Loading...</div>

  return (
    <div className="flex flex-col md:flex-row gap-6 px-2 md:px-8 max-w-7xl mx-auto">
      {/* List view (left) */}
      <div className="md:w-1/3 w-full">
        <Card className="bg-white border border-gray-200 shadow-sm rounded-xl mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-[#1A1C1E] tracking-wide">Products ({products.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Search products..."
              className="mb-4 rounded-lg border-gray-300 shadow-sm text-black"
              onChange={e => setSearch(e.target.value)}
            />
            <div className="space-y-2 max-h-[70vh] overflow-y-auto text-black">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className={`flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 shadow-sm cursor-pointer ${editing?.id === product.id ? 'ring-2 ring-blue-500' : ''}`}
                  onClick={() => {
                    setEditing(product)
                    setFormData({
                      name: product.name,
                      seriesNo: product.seriesNo,
                      sku: product.sku || '',
                      categoryId: product.categoryId,
                      description: product.description,
                      partNumberPrefix: product.partNumberPrefix,
                      glbModel: product.glbModel || '',
                      pricingEnabled: product.pricingEnabled,
                      geometryType: product.geometryType || '',
                    })
                  }}
                >
                  <div className="flex-1">
                    <div className="font-semibold text-lg text-[#1A1C1E]">{product.name}</div>
                    <div className="text-sm text-black">
                      {product.seriesNo} • SKU: {product.sku} • Category: {categories.find((c) => c.id === product.categoryId)?.name}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-lg"
                      onClick={e => {
                        e.stopPropagation();
                        setEditing(product)
                        setFormData({
                          name: product.name,
                          seriesNo: product.seriesNo,
                          sku: product.sku || '',
                          categoryId: product.categoryId,
                          description: product.description,
                          partNumberPrefix: product.partNumberPrefix,
                          glbModel: product.glbModel || '',
                          pricingEnabled: product.pricingEnabled,
                          geometryType: product.geometryType || '',
                        })
                      }}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="destructive" className="rounded-lg" onClick={e => {e.stopPropagation(); handleDelete(product.id)}}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preview/Edit view (right) */}
      <div className="md:w-2/3 w-full">
        {message && (
          <Alert className="bg-white border border-gray-200 shadow-sm mb-4">
            <AlertDescription className="flex justify-between items-center">
              {message}
              <button onClick={() => setMessage('')} className="text-xs" aria-label="Close message">
                <X className="w-4 h-4" />
              </button>
            </AlertDescription>
          </Alert>
        )}
        <Card className="bg-white border border-gray-200 shadow-md rounded-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#1A1C1E] tracking-wide">{editing ? 'Edit Product' : 'Add New Product'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Category selection */}
            <div className="flex flex-wrap gap-2 mb-4">
              {orderedCategories.map((cat) => (
                <Button
                  key={cat.id}
                  variant={formData.categoryId === cat.id ? "default" : "outline"}
                  className="px-5 py-2.5 text-base font-medium rounded-lg shadow-sm"
                  onClick={() => setFormData({ ...formData, categoryId: cat.id })}
                >
                  {cat.name}
                </Button>
              ))}
            </div>

            {/* SKU and details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Input
                  placeholder="Product Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="rounded-lg border-gray-300 shadow-sm text-black"
                />
                <Input
                  placeholder="Series Number (S108, S109...)"
                  value={formData.seriesNo}
                  onChange={(e) => setFormData({ ...formData, seriesNo: e.target.value })}
                  className="rounded-lg border-gray-300 shadow-sm text-black"
                />
                <Input
                  placeholder="SKU"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  className="rounded-lg border-gray-300 shadow-sm"
                />
                <Input
                  placeholder="Part Number Prefix"
                  value={formData.partNumberPrefix}
                  onChange={(e) => setFormData({ ...formData, partNumberPrefix: e.target.value })}
                  className="rounded-lg border-gray-300 shadow-sm"
                />
                <Input
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="rounded-lg border-gray-300 shadow-sm"
                />
              </div>
              <div className="space-y-4">
                {/* Geometry type selection */}
                <div>
                  <div className="mb-2 font-semibold text-gray-700">Select Geometry Type</div>
                  <div className="flex flex-wrap gap-2">
                    {["Cover", "CPR Flat", "Square Flat", "Circular Flat", "CMR"].map((type) => (
                      <Button
                        key={type}
                        variant={formData.geometryType === type ? "default" : "outline"}
                        className="px-4 py-2 rounded-lg shadow-sm"
                        onClick={() => setFormData({ ...formData, geometryType: type })}
                      >
                        {type}
                      </Button>
                    ))}
                  </div>
                </div>
                {/* GLB and image upload */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">Product Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                      className="block w-full text-sm rounded-lg border-gray-300 shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">
                      {formData.glbModel ? 'Replace GLB File' : 'GLB File'}
                    </label>
                    {formData.glbModel && (
                      <div className="mb-2 p-3 bg-gray-100 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded">GLB</span>
                            <span className="text-sm text-gray-600 truncate max-w-[200px]" title={formData.glbModel}>
                              {formData.glbModel.split('/').pop()}
                            </span>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={handleGLBDelete}
                            disabled={glbDeleting}
                            className="h-7"
                          >
                            {glbDeleting ? (
                              <>Removing...</>
                            ) : (
                              <><Trash2 className="w-3 h-3 mr-1" /> Remove</>
                            )}
                          </Button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 break-all">{formData.glbModel}</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept=".glb"
                      onChange={(e) => setGlbFile(e.target.files?.[0] || null)}
                      className="block w-full text-sm rounded-lg border-gray-300 shadow-sm"
                    />
                    {glbFile && (
                      <p className="text-xs text-green-600 mt-1">New file selected: {glbFile.name}</p>
                    )}
                  </div>
                  {/* GLB URL input */}
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">GLB Model URL (optional)</label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://example.com/model.glb or /models/..."
                        value={formData.glbModel}
                        onChange={(e) => setFormData({ ...formData, glbModel: e.target.value })}
                        className="rounded-lg border-gray-300 shadow-sm flex-1"
                      />
                      {formData.glbModel && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => setFormData({ ...formData, glbModel: '' })}
                          title="Clear URL"
                          className="shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing toggle */}
            <div className="flex items-center gap-2 mt-4">
              <input
                type="checkbox"
                id="pricing"
                checked={formData.pricingEnabled}
                onChange={(e) => setFormData({ ...formData, pricingEnabled: e.target.checked })}
                className="w-4 h-4 accent-blue-600"
              />
              <label htmlFor="pricing" className="text-sm text-gray-700">
                Enable Pricing for this product
              </label>
            </div>

            {/* Part number generation and summary */}
            <div className="mt-6">
              <div className="font-semibold mb-2 text-gray-700">Generated Part Number</div>
              <div className="flex gap-2 text-lg font-mono">
                {[formData.seriesNo, formData.sku, formData.geometryType, formData.partNumberPrefix].filter(Boolean).map((part, idx) => (
                  <span key={idx} className="px-2 py-1 bg-gray-100 rounded text-gray-900 border border-gray-300">{part}</span>
                ))}
              </div>
              <div className="mt-2 text-sm text-gray-500">
                {formData.name && formData.geometryType && formData.seriesNo && formData.sku
                  ? `Selected ${formData.name} with geometry ${formData.geometryType}, series ${formData.seriesNo}, SKU ${formData.sku}.`
                  : "Fill in product details to generate summary."}
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm">
                {editing ? 'Update Product' : 'Add Product'}
              </Button>
              {editing && (
                <Button
                  onClick={() => {
                    setEditing(null)
                    setFormData({
                      name: '',
                      seriesNo: '',
                      sku: '',
                      categoryId: '',
                      description: '',
                      partNumberPrefix: '',
                      glbModel: '',
                      pricingEnabled: false,
                      geometryType: '',
                    })
                  }}
                  variant="outline"
                  className="rounded-lg"
                >
                  Cancel
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

