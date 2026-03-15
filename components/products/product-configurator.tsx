"use client"

import { useState, useMemo, useEffect, lazy, Suspense } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  Check,
  Copy,
  Box,
  ImageIcon,
  RotateCcw,
} from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import {
  type ProductConfigSchema,
  defaultWgSizes,
  defaultMaterials,
  defaultGeometries,
  defaultFinishes,
  defaultPaints,
  defaultSpacersTable,
} from "@/lib/product-config"

const ThreeViewer = lazy(() => import("./three-viewer"))

interface ProductConfiguratorProps {
  config?: ProductConfigSchema | null
  productDetail?: any
  productSlug?: string
}

const productImages = [
  { id: 1, src: "/images/products/gold-waveguide-spacer-circular-flange-front-view.jpg", label: "Circular Flange - Front" },
  { id: 2, src: "/images/products/gold-waveguide-spacer-side-view.jpg", label: "Side View" },
  { id: 3, src: "/images/products/gold-waveguide-spacer-angled-view.jpg", label: "Angled View" },
  { id: 4, src: "/images/products/gold-waveguide-rectangular-flange.jpg", label: "Rectangular Flange" },
]

export function ProductConfigurator({ config, productDetail, productSlug }: ProductConfiguratorProps) {
  // Derive unique WG sizes (preserving variant order) from Shopify variant options
  const derivedWgSizes = useMemo(() => {
    const vars: Array<{ id: string; selectedOptions: Array<{ name: string; value: string }> }> =
      productDetail?.variants ?? []
    if (!vars.length) return null
    const seen = new Set<string>()
    const result: { value: string; label: string; code: string }[] = []
    for (const v of vars) {
      const size = v.selectedOptions.find((o) => o.name === "Size")?.value
      if (size && !seen.has(size)) {
        seen.add(size)
        result.push({ value: size, label: size, code: size.replace(/^WR/, "") })
      }
    }
    return result.length ? result : null
  }, [productDetail])

  // Map each WG size to its list of available flange options
  const sizeToFlanges = useMemo(() => {
    const vars: Array<{ id: string; selectedOptions: Array<{ name: string; value: string }> }> =
      productDetail?.variants ?? []
    const map: Record<string, string[]> = {}
    for (const v of vars) {
      const size = v.selectedOptions.find((o) => o.name === "Size")?.value
      const flange = v.selectedOptions.find((o) => o.name === "Flange")?.value
      if (size && flange) {
        if (!map[size]) map[size] = []
        if (!map[size].includes(flange)) map[size].push(flange)
      }
    }
    return map
  }, [productDetail])

  // Parse metafield JSON value → [{value, label, code}]
  const parseMetafield = (key: string) => {
    const mf = (productDetail?.metafields as Array<{ namespace: string; key: string; value: string }> | undefined)
      ?.find((m) => m.key === key)
    if (!mf) return null
    try {
      const obj = JSON.parse(mf.value) as Record<string, string>
      return Object.entries(obj).map(([code, label]) => ({ value: code, label, code }))
    } catch {
      return null
    }
  }

  const wgSizes = derivedWgSizes ?? config?.wgSizes ?? defaultWgSizes
  const materials = parseMetafield("material") ?? config?.materials ?? defaultMaterials
  const finishes = parseMetafield("finish") ?? config?.finishes ?? defaultFinishes
  const paints = parseMetafield("paint") ?? config?.paints ?? defaultPaints

  // Derive spacers table from variants: each unique size becomes a row,
  // flange codes are mapped to the four table columns.
  const derivedSpacersTable = useMemo(() => {
    const vars: Array<{ id: string; selectedOptions: Array<{ name: string; value: string }> }> =
      productDetail?.variants ?? []
    if (!vars.length) return null
    const rowMap: Record<string, { CPR_FLAT: boolean; SQUARE_FLAT: boolean; CIRCULAR_FLAT: boolean; CMR: boolean }> = {}
    for (const v of vars) {
      const size = v.selectedOptions.find((o) => o.name === "Size")?.value
      const flange = v.selectedOptions.find((o) => o.name === "Flange")?.value
      if (!size || !flange) continue
      if (!rowMap[size]) rowMap[size] = { CPR_FLAT: false, SQUARE_FLAT: false, CIRCULAR_FLAT: false, CMR: false }
      if (flange === "CPRF") rowMap[size].CPR_FLAT = true
      else if (flange === "C") rowMap[size].SQUARE_FLAT = true
      else if (flange === "CC") rowMap[size].CIRCULAR_FLAT = true
      else if (flange === "CMR") rowMap[size].CMR = true
    }
    const rows = Object.entries(rowMap).map(([size, options]) => ({ size, options }))
    return rows.length ? rows : null
  }, [productDetail])

  const spacersTable = derivedSpacersTable ?? config?.spacersTable ?? defaultSpacersTable
  const seriesNo = config?.seriesNo ?? "108"

  const [configState, setConfigState] = useState(() => {
    const firstSize = wgSizes[0]?.value ?? "WR28/WG22"
    const firstFlange = sizeToFlanges[firstSize]?.[0] ?? config?.geometries?.[0]?.value ?? "COVER"
    return {
      wgSize: firstSize,
      material: materials[0]?.value ?? "A",
      geometry: firstFlange,
      length: "004",
      finish: finishes[0]?.value ?? "S",
      paint: paints[0]?.value ?? "NP",
    }
  })

  // Available flange options for the currently selected WG size
  const geometries = useMemo(() => {
    const flanges = sizeToFlanges[configState.wgSize]
    if (flanges?.length) return flanges.map((f) => ({ value: f, label: f, code: f }))
    return config?.geometries ?? defaultGeometries
  }, [sizeToFlanges, configState.wgSize, config])

  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [copiedPartNumber, setCopiedPartNumber] = useState(false)
  const { addItem } = useCart()
  const [addedToCart, setAddedToCart] = useState(false)
  const [viewMode, setViewMode] = useState<"2d" | "3d">("3d")
  const [glbAvailable, setGlbAvailable] = useState<boolean | null>(null)

  // Handle when no GLB is available - automatically switch to image view
  const handleNoGlbAvailable = () => {
    setGlbAvailable(false)
    setViewMode("2d")
  }

  // Reset GLB availability check when configuration changes
  useEffect(() => {
    setGlbAvailable(null)
  }, [configState.geometry, configState.wgSize, productSlug])

  // Reset geometry to first valid flange when WG size changes
  useEffect(() => {
    setConfigState((prev) => {
      const flanges = sizeToFlanges[prev.wgSize]
      if (!flanges?.length || flanges.includes(prev.geometry)) return prev
      return { ...prev, geometry: flanges[0] }
    })
  }, [configState.wgSize, sizeToFlanges])

  const partNumberSegments = useMemo(() => {
    const wgCode = wgSizes.find((w) => w.value === configState.wgSize)?.code || "28"
    const matCode = materials.find((m) => m.value === configState.material)?.code || "B"
    const geoCode = geometries.find((g) => g.value === configState.geometry)?.code || "C"
    const finCode = finishes.find((f) => f.value === configState.finish)?.code || "C"
    const paintCode = paints.find((p) => p.value === configState.paint)?.code || "NP"

    return [
      { label: "Series", value: seriesNo, highlight: false },
      { label: "WG", value: wgCode, highlight: true },
      { label: "Mat", value: matCode, highlight: true },
      { label: "Geo", value: geoCode, highlight: true },
      { label: "Len", value: configState.length, highlight: true },
      { label: "Type", value: "T1", highlight: false },
      { label: "Fin", value: finCode, highlight: true },
      { label: "Paint", value: paintCode, highlight: true },
    ]
  }, [configState, wgSizes, materials, geometries, finishes, paints, seriesNo])

  const fullPartNumber = useMemo(() => {
    return partNumberSegments.map((s) => s.value).join("-")
  }, [partNumberSegments])

  const descriptionText = useMemo(() => {
    const geo = geometries.find((g) => g.value === configState.geometry)
    const wg = configState.wgSize.split("/")[0]
    const mat = materials.find((m) => m.value === configState.material)
    const fin = finishes.find((f) => f.value === configState.finish)
    const paintOption = paints.find((p) => p.value === configState.paint)

    return `Selected a Spacer for a waveguide size ${wg}, made of ${mat?.label?.toUpperCase() || configState.material}, with a flange geometry of ${geo?.label?.toUpperCase() || "COVER"}(${geo?.code || "C"}).Thickness of ${configState.length}, with a ${fin?.label?.toUpperCase() || "NONE"} coating and ${paintOption?.value === "NONE" ? "no paint" : paintOption?.label?.toLowerCase() + " paint"}.`
  }, [configState, geometries, materials, finishes, paints])

  const handleCopyPartNumber = () => {
    navigator.clipboard.writeText(fullPartNumber)
    setCopiedPartNumber(true)
    setTimeout(() => setCopiedPartNumber(false), 2000)
  }

  const handleAddToCart = () => {
    addItem({
      partNumber: fullPartNumber,
      description: descriptionText,
      quantity: 1,
      config: { ...configState },
    })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2500)
  }

  return (
    <section className="py-6 sm:py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Part Description Header */}
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Part Description</h2>
          <p className="text-amber-400 text-sm sm:text-base">
            {config?.description ||
              "UBS offers waveguide spacers and shims as set out in the table below in Aluminum and Bronze"}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Left Column: 3D/Image Viewer */}
          <div>
            {/* View Toggle - Only show if GLB might be available or hasn't been checked yet */}
            <div className="flex justify-center gap-2 mb-4">
              <Button
                variant={viewMode === "3d" ? "default" : "outline"}
                size="sm"
                onClick={() => glbAvailable !== false && setViewMode("3d")}
                disabled={glbAvailable === false}
                className={`h-10 px-5 ${viewMode === "3d" ? "bg-sky-600 hover:bg-sky-700" : "border-slate-600 hover:bg-slate-700"} ${glbAvailable === false ? "opacity-50 cursor-not-allowed" : ""}`}
                title={glbAvailable === false ? "No 3D model available for this configuration" : "View 3D Model"}
              >
                <Box className="h-4 w-4 mr-2" />
                3D Model
              </Button>
              <Button
                variant={viewMode === "2d" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("2d")}
                className={`h-10 px-5 ${viewMode === "2d" ? "bg-sky-600 hover:bg-sky-700" : "border-slate-600 hover:bg-slate-700"}`}
              >
                <ImageIcon className="h-4 w-4 mr-2" />
                Images
              </Button>
            </div>

            {/* Viewer Area */}
            <div className="bg-slate-900/50 rounded-xl border border-slate-700/50 overflow-hidden">
              {viewMode === "3d" ? (
                <div>
                  <Suspense
                    fallback={
                      <div className="h-72 sm:h-80 flex items-center justify-center">
                        <div className="text-slate-400 text-sm flex items-center gap-2">
                          <RotateCcw className="h-4 w-4 animate-spin" />
                          Loading 3D viewer...
                        </div>
                      </div>
                    }
                  >
                    <ThreeViewer 
                      geometry={configState.geometry} 
                      material={configState.material}
                      productSlug={productSlug}
                      wgSize={configState.wgSize}
                      onNoGlbAvailable={handleNoGlbAvailable}
                    />
                  </Suspense>
                </div>
              ) : (
                <div className="p-4">
                  {/* Image Display */}
                  <div className="relative h-56 sm:h-72 bg-gradient-to-br from-sky-800/30 to-sky-900/30 rounded-lg flex items-center justify-center mb-4">
                    <Image
                      src={productImages[currentImageIndex].src || "/placeholder.svg"}
                      alt={productImages[currentImageIndex].label}
                      width={280}
                      height={280}
                      className="object-contain max-h-full"
                    />

                    {/* Navigation Arrows */}
                    <button
                      onClick={() => setCurrentImageIndex((p) => Math.max(0, p - 1))}
                      disabled={currentImageIndex === 0}
                      className="absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/50 flex items-center justify-center text-white disabled:opacity-30 hover:bg-black/70 transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setCurrentImageIndex((p) => Math.min(productImages.length - 1, p + 1))}
                      disabled={currentImageIndex === productImages.length - 1}
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/50 flex items-center justify-center text-white disabled:opacity-30 hover:bg-black/70 transition-colors"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Image Thumbnails - Clean small row */}
                  <div className="flex justify-center gap-2">
                    {productImages.map((img, index) => (
                      <button
                        key={img.id}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-14 h-14 rounded-lg border-2 overflow-hidden transition-all ${
                          currentImageIndex === index
                            ? "border-amber-400 ring-2 ring-amber-400/30"
                            : "border-slate-600 hover:border-slate-400"
                        }`}
                      >
                        <Image
                          src={img.src || "/placeholder.svg"}
                          alt={img.label}
                          width={56}
                          height={56}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Configuration Selection */}
          <div>
            <div className="space-y-4">
              {/* Row 1: WG Size, Material, Length in one line */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs font-bold text-amber-400 uppercase mb-1.5 block">WG Size</Label>
                  <Select
                    value={configState.wgSize}
                    onValueChange={(v) => setConfigState({ ...configState, wgSize: v })}
                  >
                    <SelectTrigger className="w-full bg-slate-800 border-slate-600 h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {wgSizes.map((size) => (
                        <SelectItem key={size.value} value={size.value}>
                          {size.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs font-bold text-amber-400 uppercase mb-1.5 block">Material</Label>
                  <Select
                    value={configState.material}
                    onValueChange={(v) => setConfigState({ ...configState, material: v })}
                  >
                    <SelectTrigger className="w-full bg-slate-800 border-slate-600 h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {materials.map((mat) => (
                        <SelectItem key={mat.value} value={mat.value}>
                          {mat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs font-bold text-amber-400 uppercase mb-1.5 block">Length/Thickness</Label>
                  <Input
                    type="number"
                    value={configState.length}
                    onChange={(e) => {
                      const raw = parseInt(e.target.value, 10)
                      if (isNaN(raw)) return
                      const clamped = Math.min(1000, Math.max(4, raw))
                      setConfigState({ ...configState, length: String(clamped) })
                    }}
                    className="w-full bg-slate-800 border-slate-600 h-11"
                    min={4}
                    max={1000}
                    placeholder="004"
                  />
                </div>
              </div>

              {/* Row 2: Finish + Paint in one line */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-bold text-amber-400 uppercase mb-1.5 block">Finish</Label>
                  {finishes.length <= 2 ? (
                    <div className="flex gap-2">
                      {finishes.map((fin) => (
                        <button
                          key={fin.value}
                          onClick={() => setConfigState({ ...configState, finish: fin.value })}
                          className={`flex-1 px-4 py-2.5 rounded-lg border-2 transition-all text-sm font-medium ${
                            configState.finish === fin.value
                              ? "border-amber-400 bg-amber-400/10 text-amber-400"
                              : "border-slate-600 hover:border-slate-400 bg-slate-800/50 text-white"
                          }`}
                        >
                          {fin.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <Select
                      value={configState.finish}
                      onValueChange={(v) => setConfigState({ ...configState, finish: v })}
                    >
                      <SelectTrigger className="w-full bg-slate-800 border-slate-600 h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {finishes.map((fin) => (
                          <SelectItem key={fin.value} value={fin.value}>
                            {fin.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div>
                  <Label className="text-xs font-bold text-amber-400 uppercase mb-1.5 block">Paint</Label>
                  {paints.length <= 2 ? (
                    <div className="flex gap-2">
                      {paints.map((p) => (
                        <button
                          key={p.value}
                          onClick={() => setConfigState({ ...configState, paint: p.value })}
                          className={`flex-1 px-4 py-2.5 rounded-lg border-2 transition-all text-sm font-medium ${
                            configState.paint === p.value
                              ? "border-amber-400 bg-amber-400/10 text-amber-400"
                              : "border-slate-600 hover:border-slate-400 bg-slate-800/50 text-white"
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <Select value={configState.paint} onValueChange={(v) => setConfigState({ ...configState, paint: v })}>
                      <SelectTrigger className="w-full bg-slate-800 border-slate-600 h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {paints.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            {p.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              {/* Row 6: Geometry Type (combo buttons if <= 3, else dropdown) - moved to bottom */}
              <div>
                <Label className="text-xs font-bold text-amber-400 uppercase mb-2 block">Select Geometry Type</Label>
                {geometries.length <= 3 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {geometries.map((geo) => (
                      <button
                        key={geo.value}
                        onClick={() => setConfigState({ ...configState, geometry: geo.value })}
                        className={`p-3 rounded-lg border-2 transition-all text-left ${
                          configState.geometry === geo.value
                            ? "border-amber-400 bg-amber-400/10 ring-1 ring-amber-400/30"
                            : "border-slate-600 hover:border-slate-400 bg-slate-800/50"
                        }`}
                      >
                        <div
                          className={`text-sm font-semibold ${configState.geometry === geo.value ? "text-amber-400" : "text-white"}`}
                        >
                          {geo.label}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">Code: {geo.code}</div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <Select
                    value={configState.geometry}
                    onValueChange={(v) => setConfigState({ ...configState, geometry: v })}
                  >
                    <SelectTrigger className="bg-slate-800 border-slate-600 h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {geometries.map((geo) => (
                        <SelectItem key={geo.value} value={geo.value}>
                          {geo.label} ({geo.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            {/* Part Number Display - Compact */}
            <div className="mt-6 bg-slate-800/80 rounded-lg p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Generated Part Number</h3>
              <div className="flex flex-wrap items-center gap-1">
                {partNumberSegments.map((segment, i) => (
                  <div key={i} className="flex items-center">
                    <div
                      className={`px-2 py-1.5 rounded font-mono text-sm font-bold min-w-[36px] text-center ${
                        segment.highlight ? "bg-sky-600 text-white" : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {segment.value}
                    </div>
                    {i < partNumberSegments.length - 1 && <span className="text-slate-500 mx-0.5 font-bold">-</span>}
                  </div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyPartNumber}
                  className="ml-2 h-8 px-2 hover:bg-slate-700"
                >
                  {copiedPartNumber ? (
                    <Check className="h-4 w-4 text-green-400" />
                  ) : (
                    <Copy className="h-4 w-4 text-slate-400" />
                  )}
                </Button>
              </div>
              <div className="text-xs text-slate-500 mt-2 font-mono">{fullPartNumber}</div>
            </div>
          </div>
        </div>

        {/* Description Box */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-3">Configuration Summary</h3>
          <div className="bg-sky-900/40 border border-sky-700/40 rounded-lg p-4">
            <p className="text-slate-200 text-sm leading-relaxed">{descriptionText}</p>
          </div>
        </div>

        {/* Add to Cart Button - Clear and prominent */}
        <div className="mb-6">
          <Button
            size="lg"
            onClick={handleAddToCart}
            disabled={addedToCart}
            className={`w-full h-14 text-lg font-bold rounded-lg transition-all shadow-lg ${
              addedToCart
                ? "bg-green-600 hover:bg-green-600 text-white"
                : "bg-amber-500 text-black hover:bg-amber-400 active:scale-[0.98]"
            }`}
          >
            {addedToCart ? (
              <>
                <Check className="mr-2 h-6 w-6" />
                Added to Quote Request
              </>
            ) : (
              <>
                <ShoppingCart className="mr-2 h-6 w-6" />
                Add to Quote Request
              </>
            )}
          </Button>
        </div>

        {/* Spacers Selection Table */}
        <div>
          <h3 className="text-lg font-bold text-white mb-4">Spacers Selection</h3>
          <div className="overflow-x-auto rounded-lg border border-slate-700">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-sky-900/60">
                  <th className="border-b border-sky-700/50 px-4 py-3 text-left text-amber-400 font-bold">SIZE</th>
                  <th className="border-b border-sky-700/50 px-4 py-3 text-center text-amber-400 font-bold">
                    CPR FLAT
                  </th>
                  <th className="border-b border-sky-700/50 px-4 py-3 text-center text-amber-400 font-bold">
                    SQUARE FLAT
                  </th>
                  <th className="border-b border-sky-700/50 px-4 py-3 text-center text-amber-400 font-bold">
                    CIRCULAR FLAT
                  </th>
                  <th className="border-b border-sky-700/50 px-4 py-3 text-center text-amber-400 font-bold">CMR</th>
                </tr>
              </thead>
              <tbody>
                {spacersTable.map((row, i) => (
                  <tr
                    key={row.size}
                    className={`${i % 2 === 0 ? "bg-slate-800/30" : "bg-slate-800/10"} hover:bg-slate-700/30 transition-colors`}
                  >
                    <td className="px-4 py-2.5 text-amber-300 font-medium">{row.size}</td>
                    <td className="px-4 py-2.5 text-center">
                      {row.options.CPR_FLAT && <span className="text-amber-400 text-lg">•</span>}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {row.options.SQUARE_FLAT && <span className="text-amber-400 text-lg">•</span>}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {row.options.CIRCULAR_FLAT && <span className="text-amber-400 text-lg">•</span>}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {row.options.CMR && <span className="text-amber-400 text-lg">•</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
