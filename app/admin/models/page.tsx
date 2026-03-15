"use client"

import dynamic from "next/dynamic"

// Dynamically import the model generator to avoid SSR issues with Three.js
const ModelGenerator = dynamic(() => import("@/components/admin/model-generator"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--admin-primary)' }}></div>
        <p className="text-sm" style={{ color: 'var(--admin-gray-600)' }}>Loading 3D Model Generator...</p>
      </div>
    </div>
  ),
})

export default function ModelGeneratorPage() {
  return (
    <div className="min-h-screen bg-background">
      <ModelGenerator />
    </div>
  )
}
