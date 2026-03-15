"use client"

import type React from "react"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { X, Plus, Trash2, Upload, Loader } from "lucide-react"
import type { Category, Product } from "@/lib/db"

interface ProductFormProps {
  product: Product | null
  categories: Category[]
  pricingEnabled: boolean
  onClose: () => void
  onSave: () => void
}

export default function ProductForm({ product, categories, pricingEnabled, onClose, onSave }: ProductFormProps) {
  const [formData, setFormData] = useState({
    categoryId: product?.categoryId || categories[0]?.id || "",
    name: product?.name || "",
    slug: product?.slug || "",
    seriesNo: product?.seriesNo || "",
    description: product?.description || "",
    partNumberPrefix: product?.partNumberPrefix || "",
    sku: product?.sku || "",
    images: product?.images || [""],
    glbModel: product?.glbModel || "",
    basePrice: product?.basePrice || 0,
    pricingEnabled: product?.pricingEnabled ?? false,
    configuration: product?.configuration || {
      wgSizes: ["WR90/WG16"],
      materials: ["ALUMINUM"],
      geometries: ["COVER"],
      finishes: ["NICKEL"],
      paints: ["NONE"],
    },
  })
  const [loading, setLoading] = useState(false)
  const [glbLoading, setGlbLoading] = useState(false)
  const [glbDeleting, setGlbDeleting] = useState(false)
  const [glbError, setGlbError] = useState<string | null>(null)
  const [imageLoading, setImageLoading] = useState(false)

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }

  // Handle GLB file deletion from server
  const handleGLBDelete = async () => {
    if (!formData.glbModel) return
    
    const confirmDelete = window.confirm(
      "Are you sure you want to remove this GLB file? This will delete it from the server."
    )
    if (!confirmDelete) return

    setGlbDeleting(true)
    setGlbError(null)

    try {
      if (formData.glbModel) {
        const res = await fetch('/api/admin/media/upload', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: formData.glbModel }),
        })

        if (!res.ok) {
          const error = await res.json()
          console.warn('Could not delete file from server:', error.error)
        }
      }
      
      // Clear the GLB model from form
      setFormData({ ...formData, glbModel: "" })
    } catch (error) {
      console.error("Error deleting GLB:", error)
      // Still clear the model path even if server delete fails
      setFormData({ ...formData, glbModel: "" })
    } finally {
      setGlbDeleting(false)
    }
  }

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: product ? formData.slug : generateSlug(name),
    })
  }

  const addImage = () => {
    setFormData({ ...formData, images: [...formData.images, ""] })
  }

  const removeImage = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index)
    setFormData({ ...formData, images: newImages.length ? newImages : [""] })
  }

  const updateImage = (index: number, value: string) => {
    const newImages = [...formData.images]
    newImages[index] = value
    setFormData({ ...formData, images: newImages })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file")
      return
    }

    setImageLoading(true)
    try {
      const formDataFile = new FormData()
      formDataFile.append("file", file)
      formDataFile.append("kind", "image")

      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formDataFile,
      })

      if (res.ok) {
        const data = await res.json()
        const imageUrl = data.variants?.desktop || data.webpUrl || data.originalUrl
        updateImage(index, imageUrl)
      } else {
        alert("Failed to upload image")
      }
    } catch (error) {
      console.error("Upload error:", error)
      alert("Upload failed")
    } finally {
      setImageLoading(false)
    }
  }

  const updateConfig = (key: keyof typeof formData.configuration, value: string) => {
    const values = value
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean)
    setFormData({
      ...formData,
      configuration: { ...formData.configuration, [key]: values },
    })
  }

  const handleGLBUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith(".glb")) {
      setGlbError("Only .glb files are allowed")
      return
    }

    setGlbLoading(true)
    setGlbError(null)

    try {
      const formDataFile = new FormData()
      formDataFile.append("file", file)
      formDataFile.append("kind", "document")

      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formDataFile,
      })

      if (res.ok) {
        const data = await res.json()
        setFormData({ ...formData, glbModel: data.originalUrl })
      } else {
        const error = await res.json()
        setGlbError(error.error || "Failed to upload GLB file")
      }
    } catch (error) {
      setGlbError(error instanceof Error ? error.message : "Upload failed")
    } finally {
      setGlbLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = product ? `/api/admin/products/${product.id}` : "/api/admin/products"
      const method = product ? "PUT" : "POST"

      const submitData = {
        ...formData,
        images: formData.images.filter(Boolean),
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      })

      if (res.ok) {
        onSave()
      }
    } catch (error) {
      console.error("Error saving product:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{product ? "Edit Product" : "Add Product"}</CardTitle>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Basic Information</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                >
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Select category" />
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
                <Label htmlFor="seriesNo">Series Number</Label>
                <Input
                  id="seriesNo"
                  value={formData.seriesNo}
                  onChange={(e) => setFormData({ ...formData, seriesNo: e.target.value })}
                  placeholder="e.g., 108"
                  required
                  className="bg-background"
                />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g., Waveguide Spacers and Shims"
                  required
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="e.g., waveguide-spacers-shims"
                  required
                  className="bg-background"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="partNumberPrefix">Part Number Prefix</Label>
              <Input
                id="partNumberPrefix"
                value={formData.partNumberPrefix}
                onChange={(e) => setFormData({ ...formData, partNumberPrefix: e.target.value })}
                placeholder="e.g., 108"
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sku">SKU (Stock Keeping Unit)</Label>
              <Input
                id="sku"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="e.g., WG-108-001"
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Product description..."
                className="bg-background"
              />
            </div>
          </div>

          {/* Images */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Images</h3>
              <Button type="button" variant="outline" size="sm" onClick={addImage}>
                <Plus className="h-4 w-4 mr-1" /> Add Image
              </Button>
            </div>
            {formData.images.map((image, index) => (
              <div key={index} className="space-y-2">
                {image && (
                  <div className="relative w-full h-32 rounded-lg overflow-hidden border border-border">
                    <Image
                      src={image}
                      alt={`Product image ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-primary rounded-lg cursor-pointer hover:bg-primary/5 transition">
                    <Upload className="h-4 w-4" />
                    <span className="text-sm">Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, index)}
                      disabled={imageLoading}
                      className="hidden"
                    />
                  </label>
                  {formData.images.length > 1 && (
                    <Button type="button" variant="outline" size="icon" onClick={() => removeImage(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                {imageLoading && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader className="h-4 w-4 animate-spin" />
                    Uploading...
                  </div>
                )}
                <Input
                  value={image}
                  onChange={(e) => updateImage(index, e.target.value)}
                  placeholder="Or paste image URL"
                  className="bg-background text-xs"
                />
              </div>
            ))}
          </div>

          {/* 3D Model */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">3D Model (GLB)</h3>
              {formData.glbModel && (
                <Button 
                  type="button" 
                  variant="destructive" 
                  size="sm"
                  onClick={handleGLBDelete}
                  disabled={glbDeleting}
                >
                  {glbDeleting ? (
                    <>
                      <Loader className="h-4 w-4 mr-1 animate-spin" /> Removing...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4 mr-1" /> Remove GLB
                    </>
                  )}
                </Button>
              )}
            </div>
            
            {/* Current GLB Preview */}
            {formData.glbModel && (
              <div className="p-4 bg-secondary/30 rounded-lg border border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">GLB</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Current 3D Model</p>
                      <p className="text-xs text-muted-foreground break-all max-w-md">{formData.glbModel}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="glbFile">{formData.glbModel ? "Replace GLB File" : "Upload GLB File"}</Label>
              <input
                id="glbFile"
                type="file"
                accept=".glb"
                onChange={handleGLBUpload}
                disabled={glbLoading || !product}
                className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90 disabled:opacity-50"
              />
              {!product && (
                <p className="text-sm text-muted-foreground">Save product first to enable GLB upload</p>
              )}
              {glbLoading && <p className="text-sm text-primary">Uploading GLB file...</p>}
              {glbError && <p className="text-sm text-red-500">Error: {glbError}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="glbModel">GLB Model URL (or paste external URL)</Label>
              <div className="flex gap-2">
                <Input
                  id="glbModel"
                  value={formData.glbModel}
                  onChange={(e) => setFormData({ ...formData, glbModel: e.target.value })}
                  placeholder="https://example.com/model.glb or /models/model.glb"
                  className="bg-background flex-1"
                />
                {formData.glbModel && (
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="icon"
                    onClick={() => setFormData({ ...formData, glbModel: "" })}
                    title="Clear URL"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Configuration Options */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Configuration Options</h3>
            <p className="text-sm text-muted-foreground">Enter comma-separated values for each option</p>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="wgSizes">WG Sizes</Label>
                <Input
                  id="wgSizes"
                  value={formData.configuration.wgSizes.join(", ")}
                  onChange={(e) => updateConfig("wgSizes", e.target.value)}
                  placeholder="WR90/WG16, WR75/WG17"
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="materials">Materials</Label>
                <Input
                  id="materials"
                  value={formData.configuration.materials.join(", ")}
                  onChange={(e) => updateConfig("materials", e.target.value)}
                  placeholder="ALUMINUM, BRONZE"
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="geometries">Geometries</Label>
                <Input
                  id="geometries"
                  value={formData.configuration.geometries.join(", ")}
                  onChange={(e) => updateConfig("geometries", e.target.value)}
                  placeholder="COVER, GASKET, SHIM"
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="finishes">Finishes</Label>
                <Input
                  id="finishes"
                  value={formData.configuration.finishes.join(", ")}
                  onChange={(e) => updateConfig("finishes", e.target.value)}
                  placeholder="NICKEL, GOLD, SILVER"
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paints">Paints</Label>
                <Input
                  id="paints"
                  value={formData.configuration.paints.join(", ")}
                  onChange={(e) => updateConfig("paints", e.target.value)}
                  placeholder="NONE, BLACK, GRAY"
                  className="bg-background"
                />
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Pricing Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg border border-border">
                <div className="space-y-1">
                  <Label htmlFor="pricingEnabled" className="cursor-pointer">
                    Enable Pricing
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Allow customers to see and request pricing for this product
                  </p>
                </div>
                <Switch
                  id="pricingEnabled"
                  checked={formData.pricingEnabled}
                  onCheckedChange={(checked) =>
                    setFormData({
                      ...formData,
                      pricingEnabled: checked,
                      basePrice: checked ? formData.basePrice : 0,
                    })
                  }
                />
              </div>

              {formData.pricingEnabled && (
                <div className="space-y-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="space-y-2">
                    <Label htmlFor="basePrice">Base Price ($)</Label>
                    <Input
                      id="basePrice"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.basePrice}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          basePrice: Number.parseFloat(e.target.value) || 0,
                        })
                      }
                      placeholder="0.00"
                      className="bg-background"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      This is the base price for the product. Customers can request quotes for different configurations.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-primary" disabled={loading}>
              {loading ? "Saving..." : "Save Product"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
