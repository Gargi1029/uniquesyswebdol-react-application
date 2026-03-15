"use client"

import { useState, useCallback, useMemo } from "react"
import { Sheet, SheetContent, SheetHeader, SheetFooter } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { X, Check, AlertCircle, RefreshCw, Upload, Lock } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCan, useAdminSession, getRoleDisplayName } from "@/hooks/use-admin-role"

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
}

interface ProductFormDrawerProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
  categories: Category[]
  allProducts: Product[]
  onSave: (product: Partial<Product>) => Promise<void>
}

/**
 * Real-time SKU Validation Status
 */
function SKUValidationStatus({
  sku,
  existingSKUs,
  isEditing,
}: {
  sku: string
  existingSKUs: string[]
  isEditing: boolean
}) {
  const isDuplicate = useMemo(() => {
    if (!sku.trim()) return false
    return existingSKUs.includes(sku)
  }, [sku, existingSKUs])

  if (!sku.trim()) return null

  return (
    <div className={cn(
      "flex items-center gap-2 text-xs mt-2 p-2 rounded",
      isDuplicate
        ? "bg-red-50 text-red-700 border border-red-200"
        : "bg-green-50 text-green-700 border border-green-200"
    )}>
      {isDuplicate ? (
        <>
          <AlertCircle className="w-4 h-4" />
          <span>SKU already exists</span>
        </>
      ) : (
        <>
          <Check className="w-4 h-4" />
          <span>SKU available</span>
        </>
      )}
    </div>
  )
}

/**
 * Form Step Indicator
 */
function StepIndicator({ 
  currentStep, 
  totalSteps 
}: { 
  currentStep: number
  totalSteps: number
}) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-xs font-semibold text-gray-600">STEP</span>
      <div className="flex items-center gap-1">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1 rounded-full transition-all",
              i < currentStep ? "w-3 bg-black" : "w-2 bg-gray-300"
            )}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-gray-600">
        {currentStep} of {totalSteps}
      </span>
    </div>
  )
}

/**
 * Configuration Options Renderer
 */
function ConfigurationOptions({
  label,
  options,
  selected,
  onChange,
}: {
  label: string
  options: string[]
  selected: string[]
  onChange: (items: string[]) => void
}) {
  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter(s => s !== option))
    } else {
      onChange([...selected, option])
    }
  }

  return (
    <div className="space-y-3">
      <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
        {label}
      </Label>
      <div className="grid grid-cols-2 gap-3">
        {options.map(option => (
          <label key={option} className="flex items-center space-x-2 cursor-pointer">
            <Checkbox
              checked={selected.includes(option)}
              onCheckedChange={() => toggleOption(option)}
              className="border-gray-300"
            />
            <span className="text-xs text-gray-700 font-medium">{option}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

export function ProductFormDrawer({
  isOpen,
  onOpenChange,
  product,
  categories,
  allProducts,
  onSave,
}: ProductFormDrawerProps) {
  const [activeTab, setActiveTab] = useState("basic")
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Role-based permissions
  const canCreate = useCan("canCreate")
  const canEdit = useCan("canEdit")
  const { session } = useAdminSession()
  
  // Determine if user can perform this action
  const isAdding = !product
  const canPerformAction = isAdding ? canCreate : canEdit
  
  // Check if user has permission for SEO editing (only managers and admins)
  const canEditSEO = canEdit

  const [formData, setFormData] = useState<Partial<Product>>({
    name: product?.name || "",
    slug: product?.slug || "",
    seriesNo: product?.seriesNo || "",
    description: product?.description || "",
    partNumberPrefix: product?.partNumberPrefix || "",
    sku: product?.sku || "",
    images: product?.images || [],
    pricingEnabled: product?.pricingEnabled ?? false,
    categoryId: product?.categoryId || categories[0]?.id || "",
    metaTitle: product?.metaTitle || "",
    metaDescription: product?.metaDescription || "",
    keywords: product?.keywords || [],
    configuration: product?.configuration || {
      wgSizes: [],
      materials: [],
      geometries: [],
      finishes: [],
      paints: []
    }
  })

  // Get SKUs excluding current product
  const existingSKUs = useMemo(() => {
    return allProducts
      .filter(p => p.id !== product?.id)
      .map(p => p.sku)
  }, [allProducts, product?.id])

  const generateSlug = useCallback((name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }, [])

  const handleNameChange = useCallback((name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: product ? prev.slug : generateSlug(name)
    }))
  }, [product, generateSlug])

  const handleSave = async () => {
    setError(null)

    // Check permissions
    if (!canPerformAction) {
      setError(`You don't have permission to ${isAdding ? "create" : "edit"} products. Required: ${isAdding ? "Editor" : "Editor"} or higher.`)
      return
    }

    if (!formData.name?.trim() || !formData.categoryId) {
      setError("Name and Category are required")
      return
    }

    if (!formData.sku?.trim()) {
      setError("SKU is required")
      return
    }

    if (existingSKUs.includes(formData.sku)) {
      setError("This SKU already exists. Please use a different SKU.")
      return
    }

    setIsSaving(true)
    try {
      await onSave(formData)
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product")
    } finally {
      setIsSaving(false)
    }
  }

  const handleClose = () => {
    setActiveTab("basic")
    setError(null)
    onOpenChange(false)
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent 
        side="right" 
        className="w-full sm:w-[500px] flex flex-col bg-white"
      >
        {/* Sticky Header */}
        <SheetHeader className="border-b border-gray-200 pb-4 mb-0">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900">
                {product ? "Edit Product" : "Add New Product"}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {product ? "Update product details below" : "Create a new product in 3 steps"}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-8 w-8 p-0 rounded-lg hover:bg-gray-100"
            >
              <X className="w-4 h-4 text-gray-600" />
            </Button>
          </div>
        </SheetHeader>

        {/* Scrollable Content */}
        <ScrollArea className="flex-1 px-6 py-4">
          <div className="space-y-4 pr-4">
            {/* Step Indicator */}
            <StepIndicator 
              currentStep={
                activeTab === "basic" ? 1 : 
                activeTab === "seo" ? 2 : 3
              }
              totalSteps={3}
            />

            {/* Permission Restriction Alert */}
            {!canPerformAction && (
              <Alert className="bg-yellow-50 border border-yellow-200 text-yellow-800">
                <Lock className="w-4 h-4" />
                <AlertDescription>
                  <strong>Read-Only Mode:</strong> You don't have permission to {isAdding ? "create" : "edit"} products. You can view this product but cannot make changes.
                </AlertDescription>
              </Alert>
            )}

            {/* Error Alert */}
            {error && (
              <Alert className="bg-red-50 border border-red-200 text-red-700">
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-gray-100 p-1 rounded-lg">
                <TabsTrigger 
                  value="basic"
                  className={cn(
                    "text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-black rounded",
                    !canPerformAction && "opacity-50 cursor-not-allowed"
                  )}
                  disabled={!canPerformAction}
                >
                  Basic Info
                </TabsTrigger>
                <TabsTrigger 
                  value="seo"
                  className={cn(
                    "text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-black rounded flex items-center justify-center gap-1",
                    !canEditSEO && "opacity-50 cursor-not-allowed"
                  )}
                  disabled={!canEditSEO}
                  title={!canEditSEO ? "Editor or higher role required" : undefined}
                >
                  SEO
                  {!canEditSEO && <Lock className="w-3 h-3" />}
                </TabsTrigger>
                <TabsTrigger 
                  value="config"
                  className={cn(
                    "text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-black rounded",
                    !canPerformAction && "opacity-50 cursor-not-allowed"
                  )}
                  disabled={!canPerformAction}
                >
                  Config
                </TabsTrigger>
              </TabsList>

              {/* BASIC INFO TAB */}
              <TabsContent value="basic" className="space-y-4 mt-4">
                {/* Category Selection */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Category *</Label>
                  <Select 
                    value={formData.categoryId || ""} 
                    onValueChange={(value) => 
                      setFormData(prev => ({ ...prev, categoryId: value }))
                    }
                  >
                    <SelectTrigger className="border border-gray-300 rounded-lg">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Product Name */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Product Name *</Label>
                  <Input
                    placeholder="e.g., NARDA WR-62 Coupler"
                    value={formData.name || ""}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                {/* Series Number */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Series Number</Label>
                  <Input
                    placeholder="e.g., WR-62"
                    value={formData.seriesNo || ""}
                    onChange={(e) => 
                      setFormData(prev => ({ ...prev, seriesNo: e.target.value }))
                    }
                    className="border border-gray-300 rounded-lg text-sm font-mono"
                  />
                </div>

                {/* SKU with Real-time Validation */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">SKU *</Label>
                  <Input
                    placeholder="e.g., SKU-WR62-001"
                    value={formData.sku || ""}
                    onChange={(e) => 
                      setFormData(prev => ({ ...prev, sku: e.target.value }))
                    }
                    className="border border-gray-300 rounded-lg text-sm font-mono"
                  />
                  <SKUValidationStatus
                    sku={formData.sku || ""}
                    existingSKUs={existingSKUs}
                    isEditing={!!product}
                  />
                </div>

                {/* Part Number Prefix */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Part Number Prefix</Label>
                  <Input
                    placeholder="e.g., NARDA-"
                    value={formData.partNumberPrefix || ""}
                    onChange={(e) => 
                      setFormData(prev => ({ ...prev, partNumberPrefix: e.target.value }))
                    }
                    className="border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Description</Label>
                  <Textarea
                    placeholder="Product description..."
                    value={formData.description || ""}
                    onChange={(e) => 
                      setFormData(prev => ({ ...prev, description: e.target.value }))
                    }
                    className="border border-gray-300 rounded-lg text-sm resize-none"
                    rows={4}
                  />
                </div>

                {/* Pricing Enabled Toggle */}
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm font-medium text-gray-700">Enable Pricing</span>
                  <Switch
                    checked={formData.pricingEnabled || false}
                    onCheckedChange={(checked) => 
                      setFormData(prev => ({ ...prev, pricingEnabled: checked }))
                    }
                  />
                </div>
              </TabsContent>

              {/* SEO TAB */}
              <TabsContent value="seo" className="space-y-4 mt-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <p className="text-xs text-blue-700">
                    Optimize your product for search engines with metadata
                  </p>
                </div>

                {/* Meta Title */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Meta Title</Label>
                  <Input
                    placeholder="Product SEO title (50-60 chars)"
                    value={formData.metaTitle || ""}
                    onChange={(e) => 
                      setFormData(prev => ({ ...prev, metaTitle: e.target.value }))
                    }
                    maxLength={60}
                    className="border border-gray-300 rounded-lg text-sm"
                  />
                  <p className="text-xs text-gray-500">
                    {formData.metaTitle?.length || 0}/60
                  </p>
                </div>

                {/* Meta Description */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Meta Description</Label>
                  <Textarea
                    placeholder="Product meta description (150-160 chars)"
                    value={formData.metaDescription || ""}
                    onChange={(e) => 
                      setFormData(prev => ({ ...prev, metaDescription: e.target.value }))
                    }
                    maxLength={160}
                    className="border border-gray-300 rounded-lg text-sm resize-none"
                    rows={3}
                  />
                  <p className="text-xs text-gray-500">
                    {formData.metaDescription?.length || 0}/160
                  </p>
                </div>

                {/* Keywords */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Keywords</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add keyword and press Enter"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const value = (e.target as HTMLInputElement).value.trim()
                          if (value) {
                            setFormData(prev => ({
                              ...prev,
                              keywords: [...(prev.keywords || []), value]
                            }))
                            ;(e.target as HTMLInputElement).value = ""
                          }
                        }
                      }}
                      className="border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.keywords?.map((keyword) => (
                      <Badge 
                        key={keyword}
                        variant="secondary"
                        className="bg-gray-200 text-gray-800 cursor-pointer"
                        onClick={() => 
                          setFormData(prev => ({
                            ...prev,
                            keywords: (prev.keywords || []).filter(k => k !== keyword)
                          }))
                        }
                      >
                        {keyword}
                        <X className="w-3 h-3 ml-1" />
                      </Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* CONFIGURATION TAB */}
              <TabsContent value="config" className="space-y-6 mt-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                  <p className="text-xs text-yellow-800">
                    Select all specifications applicable to this product
                  </p>
                </div>

                {/* WG Sizes */}
                <ConfigurationOptions
                  label="Waveguide Sizes"
                  options={["WR90/WG16", "WR62/WG13", "WR42/WG10", "WR28/WG9", "WR19/WG8"]}
                  selected={formData.configuration?.wgSizes || []}
                  onChange={(items) => 
                    setFormData(prev => ({
                      ...prev,
                      configuration: { ...prev.configuration!, wgSizes: items }
                    }))
                  }
                />

                {/* Materials */}
                <ConfigurationOptions
                  label="Materials"
                  options={["ALUMINUM", "COPPER", "BRASS", "STAINLESS STEEL"]}
                  selected={formData.configuration?.materials || []}
                  onChange={(items) => 
                    setFormData(prev => ({
                      ...prev,
                      configuration: { ...prev.configuration!, materials: items }
                    }))
                  }
                />

                {/* Geometries */}
                <ConfigurationOptions
                  label="Geometries"
                  options={["COVER", "FLANGE", "WAVEGUIDE"]}
                  selected={formData.configuration?.geometries || []}
                  onChange={(items) => 
                    setFormData(prev => ({
                      ...prev,
                      configuration: { ...prev.configuration!, geometries: items }
                    }))
                  }
                />

                {/* Finishes */}
                <ConfigurationOptions
                  label="Finishes"
                  options={["NICKEL", "GOLD", "SILVER", "BARE"]}
                  selected={formData.configuration?.finishes || []}
                  onChange={(items) => 
                    setFormData(prev => ({
                      ...prev,
                      configuration: { ...prev.configuration!, finishes: items }
                    }))
                  }
                />

                {/* Paints */}
                <ConfigurationOptions
                  label="Paint Options"
                  options={["NONE", "BLACK", "CUSTOM"]}
                  selected={formData.configuration?.paints || []}
                  onChange={(items) => 
                    setFormData(prev => ({
                      ...prev,
                      configuration: { ...prev.configuration!, paints: items }
                    }))
                  }
                />
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>

        {/* Sticky Footer */}
        <SheetFooter className="border-t border-gray-200 pt-4 bg-white">
          <Button
            variant="outline"
            onClick={handleClose}
            className="border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg"
          >
            Close
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving || !canPerformAction}
            title={!canPerformAction ? `Only ${isAdding ? "Editor" : "Editor"} or higher can ${isAdding ? "create" : "edit"} products` : undefined}
            className={cn(
              "rounded-lg",
              canPerformAction 
                ? "bg-black text-white hover:bg-gray-900" 
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            )}
          >
            {!canPerformAction ? (
              <>
                <Lock className="w-4 h-4 mr-2" />
                No Permission
              </>
            ) : isSaving ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                {product ? "Update" : "Create"} Product
              </>
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
