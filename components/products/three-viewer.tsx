"use client"
import { useRef, useState, useEffect, Suspense, lazy } from "react"
import { Button } from "@/components/ui/button"

const geometryNames: Record<string, string> = {
  COVER: "Circular Cover Flange",
  CIRCULAR_FLAT: "Circular Flat Flange",
  SQUARE_FLAT: "Square Flat Flange",
  CPR_FLAT: "CPR Flat Spacer",
  CMR: "CMR Flange",
  STRAIGHT: "Straight Waveguide",
  BENT: "Bent Waveguide",
}

const ZoomInIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" x2="16.65" y1="21" y2="16.65" />
    <line x1="11" x2="11" y1="8" y2="14" />
    <line x1="8" x2="14" y1="11" y2="11" />
  </svg>
)

const ZoomOutIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" x2="16.65" y1="21" y2="16.65" />
    <line x1="8" x2="14" y1="11" y2="11" />
  </svg>
)

const RotateCcwIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
)

const Maximize2Icon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" x2="14" y1="3" y2="10" />
    <line x1="3" x2="10" y1="21" y2="14" />
  </svg>
)

interface ThreeViewerProps {
  geometry: string
  material: string
  compact?: boolean
  productSlug?: string
  wgSize?: string
  onNoGlbAvailable?: () => void
}

const ThreeCanvas = lazy(() => import("./three-canvas"))

export default function ThreeViewer({ geometry, material, compact = false, productSlug, wgSize, onNoGlbAvailable }: ThreeViewerProps) {
  const [mounted, setMounted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [resetKey, setResetKey] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleZoomIn = () => setZoomLevel((prev) => Math.max(0.5, prev * 0.8))
  const handleZoomOut = () => setZoomLevel((prev) => Math.min(2, prev * 1.25))
  const handleReset = () => {
    setZoomLevel(1)
    setResetKey((prev) => prev + 1)
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => {
          // Ignore fullscreen errors (permissions/user gesture)
          setIsFullscreen(!!document.fullscreenElement)
        })
    } else if (document.exitFullscreen) {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(() => {
          setIsFullscreen(!!document.fullscreenElement)
        })
    }
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange)
  }, [])

  const heightClass = compact ? "h-48 sm:h-56" : "h-56 sm:h-72 lg:h-80"
  const geometryDisplayName = geometryNames[geometry] || "Waveguide Model"

  if (!mounted) {
    return (
      <div className="space-y-2">
        <p className="text-center text-slate-400 text-sm">{geometryDisplayName}</p>
        <div
          className={`${heightClass} rounded-lg overflow-hidden bg-gradient-to-b from-slate-800 to-slate-900 flex items-center justify-center`}
        >
          <div className="text-slate-500 text-sm">Loading 3D viewer...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <p className="text-center text-slate-400 text-sm">{geometryDisplayName}</p>
      <div ref={containerRef} className={`relative ${isFullscreen ? "h-screen w-screen bg-slate-900" : ""}`}>
        <div
          className={`${isFullscreen ? "h-full" : heightClass} rounded-lg overflow-hidden bg-gradient-to-b from-slate-800 to-slate-900`}
        >
          <Suspense
            fallback={
              <div className="h-full flex items-center justify-center">
                <div className="text-slate-500 text-sm">Loading 3D viewer...</div>
              </div>
            }
          >
            <ThreeCanvas 
              geometry={geometry} 
              material={material} 
              zoomLevel={zoomLevel} 
              resetKey={resetKey}
              productSlug={productSlug}
              wgSize={wgSize}
              onNoGlbAvailable={onNoGlbAvailable}
            />
          </Suspense>
        </div>

        {/* Zoom controls */}
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          <Button
            variant="secondary"
            size="icon"
            className="h-9 w-9 sm:h-8 sm:w-8 bg-slate-800/80 hover:bg-slate-700 border border-slate-600 touch-manipulation"
            onClick={handleZoomIn}
          >
            <ZoomInIcon />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="h-9 w-9 sm:h-8 sm:w-8 bg-slate-800/80 hover:bg-slate-700 border border-slate-600 touch-manipulation"
            onClick={handleZoomOut}
          >
            <ZoomOutIcon />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="h-9 w-9 sm:h-8 sm:w-8 bg-slate-800/80 hover:bg-slate-700 border border-slate-600 touch-manipulation"
            onClick={handleReset}
          >
            <RotateCcwIcon />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="h-9 w-9 sm:h-8 sm:w-8 bg-slate-800/80 hover:bg-slate-700 border border-slate-600 touch-manipulation"
            onClick={toggleFullscreen}
          >
            <Maximize2Icon />
          </Button>
        </div>

        <div className="absolute bottom-2 left-2 text-[10px] sm:text-xs text-slate-500 bg-slate-900/60 px-2 py-1 rounded">
          <span className="hidden sm:inline">Drag to rotate | Scroll to zoom</span>
          <span className="sm:hidden">Touch to rotate | Pinch to zoom</span>
        </div>
      </div>
    </div>
  )
}
