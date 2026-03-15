"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  Plus,
  X,
  ArrowLeft,
  Package,
  Upload,
  Trash2
} from "lucide-react"

interface Category {
  id: string
  name: string
  slug: string
}

interface ProductForm {
  categoryId: string
  name: string
  slug: string
  seriesNo: string
  description: string
  partNumberPrefix: string
  sku: string
  images: string[]
  glbModel: string
  pricingEnabled: boolean
  configuration: {
    wgSizes: string[]
    materials: string[]
    geometries: string[]
    finishes: string[]
    paints: string[]
  }
}

export default function AddProductPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null)

  const [form, setForm] = useState<ProductForm>({
    categoryId: "",
    name: "",
    slug: "",
    seriesNo: "",
    description: "",
    partNumberPrefix: "",
    sku: "",
    images: [""],
    glbModel: "",
    pricingEnabled: false,
    configuration: {
      wgSizes: [],
      materials: [],
      geometries: [],
      finishes: [],
      paints: []
    }
  })

  // Temporary input states for adding configuration values
  const [tempWgSize, setTempWgSize] = useState("")
  const [tempMaterial, setTempMaterial] = useState("")
  const [tempGeometry, setTempGeometry] = useState("")
  const [tempFinish, setTempFinish] = useState("")
  const [tempPaint, setTempPaint] = useState("")
  const [imageLoading, setImageLoading] = useState(false)
  const [glbLoading, setGlbLoading] = useState(false)
  const [glbError, setGlbError] = useState<string | null>(null)

  const loadCategories = useCallback(async () => {
    try {
      const response = await fetch("/api/categories")
      const data = await response.json()
      setCategories(data)
    } catch (error) {
      showMessage("error", "Failed to load categories")
    } finally {
      setLoadingCategories(false)
    }
  }, [])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  // Auto-generate slug from name
  useEffect(() => {
    if (form.name && !form.slug) {
      const autoSlug = form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
      setForm(prev => ({ ...prev, slug: autoSlug }))
    }
  }, [form.name, form.slug])

  // Auto-populate SKU and part number prefix from series number
  useEffect(() => {
    if (form.seriesNo) {
      if (!form.partNumberPrefix) {
        setForm(prev => ({ ...prev, partNumberPrefix: form.seriesNo }))
      }
      if (!form.sku) {
        setForm(prev => ({ ...prev, sku: form.seriesNo }))
      }
    }
  }, [form.seriesNo, form.partNumberPrefix, form.sku])

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.name || !form.categoryId) {
      showMessage("error", "Product name and category are required")
      return
    }

    setLoading(true)
    setMessage(null)

    try {
      const payload = {
        ...form,
        images: form.images.filter(Boolean),
      }

      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (response.ok) {
        showMessage("success", "Product added successfully!")
        setTimeout(() => {
          router.push("/admin/data-management")
        }, 2000)
      } else {
        showMessage("error", data.error || "Failed to add product")
      }
    } catch (error: any) {
      showMessage("error", error.message || "Failed to add product")
    } finally {
      setLoading(false)
    }
  }

  const addConfigValue = (key: keyof ProductForm["configuration"], value: string, setter: (v: string) => void) => {
    if (!value.trim()) return
    
    if (!form.configuration[key].includes(value.trim())) {
      setForm(prev => ({
        ...prev,
        configuration: {
          ...prev.configuration,
          [key]: [...prev.configuration[key], value.trim()]
        }
      }))
    }
    setter("")
  }

  const removeConfigValue = (key: keyof ProductForm["configuration"], value: string) => {
    setForm(prev => ({
      ...prev,
      configuration: {
        ...prev.configuration,
        [key]: prev.configuration[key].filter(v => v !== value)
      }
    }))
  }

  const addImage = () => {
    setForm((prev) => ({ ...prev, images: [...prev.images, ""] }))
  }

  const removeImage = (index: number) => {
    setForm((prev) => {
      const images = prev.images.filter((_, i) => i !== index)
      return { ...prev, images: images.length > 0 ? images : [""] }
    })
  }

  const updateImage = (index: number, value: string) => {
    setForm((prev) => {
      const images = [...prev.images]
      images[index] = value
      return { ...prev, images }
    })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      showMessage("error", "Please upload an image file")
      return
    }

    setImageLoading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("kind", "image")

      const response = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()
      if (response.ok && data.originalUrl) {
        const imageUrl = data.variants?.desktop || data.webpUrl || data.originalUrl
        updateImage(index, imageUrl)
      } else {
        showMessage("error", data.error || "Failed to upload image")
      }
    } catch (error: any) {
      showMessage("error", error.message || "Failed to upload image")
    } finally {
      setImageLoading(false)
    }
  }

  const handleGLBUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.toLowerCase().endsWith(".glb")) {
      setGlbError("Only .glb files are allowed")
      return
    }

    setGlbLoading(true)
    setGlbError(null)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("kind", "document")

      const response = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()
      if (response.ok && data.originalUrl) {
        setForm((prev) => ({ ...prev, glbModel: data.originalUrl }))
      } else {
        setGlbError(data.error || "Failed to upload GLB file")
      }
    } catch (error: any) {
      setGlbError(error.message || "Failed to upload GLB file")
    } finally {
      setGlbLoading(false)
    }
  }

  if (loadingCategories) {
    return (
      <div className="container mx-auto py-10 px-4">
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto max-w-5xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/admin/data-management")}
            className="mb-4 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Product Management
          </Button>

          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted/30">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Add New Product</h1>
              <p className="text-sm text-muted-foreground">
                Fill in the details to add a new product to your catalog
              </p>
            </div>
          </div>
        </div>

      {/* Status Message */}
      {message && (
        <Alert className={`mb-6 ${message.type === "success" ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"}`}>
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          ) : (
            <XCircle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription className={message.type === "success" ? "text-green-900" : "text-red-900"}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card className="border border-border shadow-none">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Basic Information</CardTitle>
              <CardDescription>
                Essential product details and identification
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(value) => setForm(prev => ({ ...prev, categoryId: value }))}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Waveguide Adapters"
                  value={form.name}
                  onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                  required
                  className="h-9 text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug (URL-friendly name)</Label>
                <Input
                  id="slug"
                  placeholder="e.g., waveguide-adapters"
                  value={form.slug}
                  onChange={(e) => setForm(prev => ({ ...prev, slug: e.target.value }))}
                  className="h-9 text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Auto-generated from product name. Used in URLs.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="seriesNo">Series Number</Label>
                  <Input
                    id="seriesNo"
                    placeholder="e.g., 101"
                    value={form.seriesNo}
                    onChange={(e) => setForm(prev => ({ ...prev, seriesNo: e.target.value }))}
                    className="h-9 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    placeholder="e.g., 101"
                    value={form.sku}
                    onChange={(e) => setForm(prev => ({ ...prev, sku: e.target.value }))}
                    className="h-9 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="partNumberPrefix">Part Number Prefix</Label>
                  <Input
                    id="partNumberPrefix"
                    placeholder="e.g., 101"
                    value={form.partNumberPrefix}
                    onChange={(e) => setForm(prev => ({ ...prev, partNumberPrefix: e.target.value }))}
                    className="h-9 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Enter product description..."
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                  className="min-h-[120px] text-sm"
                />
              </div>

              <div className="flex items-center justify-between rounded-md border border-border/60 bg-muted/20 px-3 py-2">
                <div>
                  <Label htmlFor="pricing" className="text-sm">Enable Pricing</Label>
                  <p className="text-xs text-muted-foreground">Show pricing in the catalog for this product.</p>
                </div>
                <Switch
                  id="pricing"
                  checked={form.pricingEnabled}
                  onCheckedChange={(checked) => setForm(prev => ({ ...prev, pricingEnabled: checked }))}
                />
              </div>
            </CardContent>
          </Card>

        {/* Product Media */}
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Product Media</CardTitle>
            <CardDescription>
              Upload product photos and a 3D model (.glb)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Photos</Label>
                <Button type="button" variant="outline" size="sm" onClick={addImage}>
                  <Plus className="h-4 w-4 mr-1" /> Add Photo
                </Button>
              </div>

              {form.images.map((image, index) => (
                <div key={index} className="space-y-2 rounded-md border border-border/60 bg-muted/10 p-3">
                  {image && (
                    <div className="relative h-32 w-full overflow-hidden rounded-md border bg-muted/20">
                      <img
                        src={image}
                        alt={`Product image ${index + 1}`}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          const target = e.currentTarget
                          target.style.display = "none"
                        }}
                      />
                    </div>
                  )}
                  <div className="flex gap-2">
                    <label className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border-2 border-dashed rounded-md cursor-pointer text-xs hover:bg-accent/30 transition">
                      <Upload className="h-4 w-4" />
                      <span className="text-sm">Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload(e, index)}
                        disabled={imageLoading}
                      />
                    </label>
                    {form.images.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-9 w-9"
                        onClick={() => removeImage(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <Input
                    placeholder="Or paste image URL"
                    value={image}
                    onChange={(e) => updateImage(index, e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
              ))}

              {imageLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading photo...
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Label htmlFor="glbFile">3D Model (.glb)</Label>
              {form.glbModel && (
                <div className="rounded-md border bg-secondary/30 p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                      <span className="text-xs font-bold text-primary">GLB</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Current 3D Model</p>
                      <p className="max-w-[560px] break-all text-xs text-muted-foreground">{form.glbModel}</p>
                    </div>
                  </div>
                </div>
              )}
              <input
                id="glbFile"
                type="file"
                accept=".glb"
                onChange={handleGLBUpload}
                disabled={glbLoading}
                className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90 disabled:opacity-50"
              />
              {glbLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading GLB...
                </div>
              )}
              {glbError && <p className="text-sm text-red-600">{glbError}</p>}

              <Input
                placeholder="Or paste GLB URL"
                value={form.glbModel}
                onChange={(e) => setForm((prev) => ({ ...prev, glbModel: e.target.value }))}
                className="h-9 text-sm"
              />
              {form.glbModel && (
                <p className="text-xs text-muted-foreground break-all">Current model: {form.glbModel}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Configuration Options */}
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Configuration Options</CardTitle>
            <CardDescription>
              Define available options for product customization
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* WG Sizes */}
            <div>
              <Label>Waveguide Sizes</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="e.g., WR90/WG16"
                  value={tempWgSize}
                  onChange={(e) => setTempWgSize(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addConfigValue("wgSizes", tempWgSize, setTempWgSize)
                    }
                  }}
                  className="h-9 text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => addConfigValue("wgSizes", tempWgSize, setTempWgSize)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.configuration.wgSizes.map((size) => (
                  <Badge key={size} variant="secondary">
                    {size}
                    <button
                      type="button"
                      onClick={() => removeConfigValue("wgSizes", size)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Materials */}
            <div>
              <Label>Materials</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="e.g., ALUMINUM, BRASS"
                  value={tempMaterial}
                  onChange={(e) => setTempMaterial(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addConfigValue("materials", tempMaterial, setTempMaterial)
                    }
                  }}
                  className="h-9 text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => addConfigValue("materials", tempMaterial, setTempMaterial)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.configuration.materials.map((material) => (
                  <Badge key={material} variant="secondary">
                    {material}
                    <button
                      type="button"
                      onClick={() => removeConfigValue("materials", material)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Geometries */}
            <div>
              <Label>Geometries</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="e.g., SQUARE, CIRCULAR"
                  value={tempGeometry}
                  onChange={(e) => setTempGeometry(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addConfigValue("geometries", tempGeometry, setTempGeometry)
                    }
                  }}
                  className="h-9 text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => addConfigValue("geometries", tempGeometry, setTempGeometry)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.configuration.geometries.map((geometry) => (
                  <Badge key={geometry} variant="secondary">
                    {geometry}
                    <button
                      type="button"
                      onClick={() => removeConfigValue("geometries", geometry)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Finishes */}
            <div>
              <Label>Finishes</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="e.g., NICKEL, GOLD"
                  value={tempFinish}
                  onChange={(e) => setTempFinish(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addConfigValue("finishes", tempFinish, setTempFinish)
                    }
                  }}
                  className="h-9 text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => addConfigValue("finishes", tempFinish, setTempFinish)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.configuration.finishes.map((finish) => (
                  <Badge key={finish} variant="secondary">
                    {finish}
                    <button
                      type="button"
                      onClick={() => removeConfigValue("finishes", finish)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Paints */}
            <div>
              <Label>Paints</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="e.g., NONE, BLACK, WHITE"
                  value={tempPaint}
                  onChange={(e) => setTempPaint(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addConfigValue("paints", tempPaint, setTempPaint)
                    }
                  }}
                  className="h-9 text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => addConfigValue("paints", tempPaint, setTempPaint)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.configuration.paints.map((paint) => (
                  <Badge key={paint} variant="secondary">
                    {paint}
                    <button
                      type="button"
                      onClick={() => removeConfigValue("paints", paint)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Buttons */}
        <div className="flex gap-3 justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => router.push("/admin/data-management")}
            disabled={loading}
            className="h-9"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={loading} className="h-9">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Adding Product...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Add Product
              </>
            )}
          </Button>
        </div>
        </form>
      </div>
    </div>
  )
}
