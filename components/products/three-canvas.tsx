"use client"

import { useRef, useEffect, useState, Suspense } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { OrbitControls, Center, PerspectiveCamera, useGLTF } from "@react-three/drei"
import type * as THREE from "three"

interface ThreeCanvasProps {
  geometry: string
  material: string
  zoomLevel: number
  resetKey: number
  productSlug?: string
  wgSize?: string
  onNoGlbAvailable?: () => void
}

// Map geometry values to folder names
const geometryToFolder: Record<string, string> = {
  // Spacers/Shims geometries
  COVER: "cover",
  CPR_FLAT: "cpr-flat",
  SQUARE_FLAT: "square-flat",
  CIRCULAR_FLAT: "circular-flat",
  CMR: "cmr",
  // Flange geometries
  UG: "ug-flange",
  CPR: "cpr-flange",
  CMR_FLANGE: "cmr-flange",
  UG_FLANGE: "ug-flange",
  CPR_FLANGE: "cpr-flange",
  // Waveguide geometries
  STRAIGHT: "straight",
  BENT: "bent",
  // Adapter geometries
  END_LAUNCH: "end-launch",
  RIGHT_ANGLE: "right-angle",
  // Default fallback
  DEFAULT: "default",
}

// GLB Model Loader component
function GLBModel({ url, material }: { url: string; material: string }) {
  const meshRef = useRef<THREE.Group>(null)
  const { scene } = useGLTF(url)
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.2
    }
  })

  return (
    <group ref={meshRef}>
      <primitive object={scene.clone()} scale={1} />
    </group>
  )
}

// Component to check if GLB exists and load it
function ModelLoader({ 
  productSlug, 
  geometry, 
  wgSize, 
  material, 
  onFallback 
}: { 
  productSlug?: string
  geometry: string
  wgSize?: string
  material: string
  onFallback: () => void
}) {
  const [glbExists, setGlbExists] = useState<boolean | null>(null)
  const [glbUrl, setGlbUrl] = useState<string>("")

  useEffect(() => {
    if (!productSlug || !wgSize) {
      setGlbExists(false)
      return
    }

    const geometryFolder = geometryToFolder[geometry] || geometry.toLowerCase().replace(/_/g, '-')
    const wgSizeClean = wgSize.split("/")[0].toLowerCase() // e.g., "WR90/WG16" -> "wr90"
    
    // Build list of URLs to try in order
    const urlsToTry = [
      `/models/products/${productSlug}/${geometryFolder}/${wgSizeClean}.glb`,
      `/models/products/${productSlug}/default/${wgSizeClean}.glb`,
      `/models/products/${productSlug}/straight/${wgSizeClean}.glb`, // Common fallback for waveguides
      `/models/products/${productSlug}/cover/${wgSizeClean}.glb`, // Common fallback for spacers
    ]
    
    console.log("Trying to load GLB for:", productSlug, "geometry:", geometry, "wgSize:", wgSizeClean)
    
    // Try URLs in sequence
    const tryUrl = async (index: number): Promise<void> => {
      if (index >= urlsToTry.length) {
        console.log("No GLB found for this product/size")
        setGlbExists(false)
        return
      }
      
      const url = urlsToTry[index]
      try {
        const response = await fetch(url, { method: "HEAD" })
        if (response.ok) {
          console.log("Found GLB:", url)
          setGlbUrl(url)
          setGlbExists(true)
        } else {
          await tryUrl(index + 1)
        }
      } catch {
        await tryUrl(index + 1)
      }
    }
    
    tryUrl(0)
  }, [productSlug, geometry, wgSize])

  useEffect(() => {
    if (glbExists === false) {
      onFallback()
    }
  }, [glbExists, onFallback])

  if (glbExists === null) {
    return null // Loading state
  }

  if (glbExists && glbUrl) {
    return (
      <Suspense fallback={null}>
        <GLBModel url={glbUrl} material={material} />
      </Suspense>
    )
  }

  return null
}

function CircularFlangeModel({ material }: { material: string }) {
  const meshRef = useRef<THREE.Group>(null)
  const baseColor = material === "ALUMINUM" ? "#D4AF37" : "#CD7F32"

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.2
    }
  })

  return (
    <group ref={meshRef} scale={1.2}>
      {/* Main circular flange body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 0.08, 64]} />
        <meshStandardMaterial color={baseColor} metalness={0.9} roughness={0.15} />
      </mesh>

      {/* Inner raised ring around aperture */}
      <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.45, 0.08, 16, 48]} />
        <meshStandardMaterial color={baseColor} metalness={0.9} roughness={0.15} />
      </mesh>

      {/* Rectangular waveguide aperture cutout */}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.5, 0.08, 0.25]} />
        <meshStandardMaterial color="#0a0a0a" metalness={0} roughness={1} />
      </mesh>

      {/* 8 outer mounting holes evenly distributed */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * 45 * Math.PI) / 180
        const x = Math.cos(angle) * 1.0
        const z = Math.sin(angle) * 1.0
        return (
          <mesh key={`outer-${i}`} position={[x, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.12, 16]} />
            <meshStandardMaterial color="#0a0a0a" metalness={0} roughness={1} />
          </mesh>
        )
      })}

      {/* 4 inner alignment pin holes */}
      {[45, 135, 225, 315].map((angleDeg, i) => {
        const angle = (angleDeg * Math.PI) / 180
        const x = Math.cos(angle) * 0.6
        const z = Math.sin(angle) * 0.6
        return (
          <mesh key={`inner-${i}`} position={[x, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.12, 16]} />
            <meshStandardMaterial color="#0a0a0a" metalness={0} roughness={1} />
          </mesh>
        )
      })}
    </group>
  )
}

function RectangularSpacerModel({ material }: { material: string }) {
  const meshRef = useRef<THREE.Group>(null)
  const baseColor = material === "ALUMINUM" ? "#D4AF37" : "#CD7F32"

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.2
    }
  })

  return (
    <group ref={meshRef} scale={0.9}>
      {/* Main rectangular body */}
      <mesh>
        <boxGeometry args={[2.0, 0.12, 1.2]} />
        <meshStandardMaterial color={baseColor} metalness={0.9} roughness={0.15} />
      </mesh>

      {/* Rectangular waveguide aperture */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.2, 0.16, 0.55]} />
        <meshStandardMaterial color="#0a0a0a" metalness={0} roughness={1} />
      </mesh>

      {/* 4 corner mounting holes */}
      {[
        [-0.8, 0.45],
        [0.8, 0.45],
        [-0.8, -0.45],
        [0.8, -0.45],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.16, 16]} />
          <meshStandardMaterial color="#0a0a0a" metalness={0} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function SquareFlangeModel({ material }: { material: string }) {
  const meshRef = useRef<THREE.Group>(null)
  const baseColor = material === "ALUMINUM" ? "#D4AF37" : "#CD7F32"

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.2
    }
  })

  return (
    <group ref={meshRef} scale={1.0}>
      {/* Main square flange body */}
      <mesh>
        <boxGeometry args={[1.8, 0.1, 1.8]} />
        <meshStandardMaterial color={baseColor} metalness={0.9} roughness={0.15} />
      </mesh>

      {/* Rectangular waveguide aperture */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.6, 0.14, 0.3]} />
        <meshStandardMaterial color="#0a0a0a" metalness={0} roughness={1} />
      </mesh>

      {/* 4 corner mounting holes */}
      {[
        [-0.7, 0.7],
        [0.7, 0.7],
        [-0.7, -0.7],
        [0.7, -0.7],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.14, 16]} />
          <meshStandardMaterial color="#0a0a0a" metalness={0} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function CameraController({ zoomLevel, resetKey }: { zoomLevel: number; resetKey: number }) {
  const { camera } = useThree()
  const initialDistance = 4

  useEffect(() => {
    const distance = initialDistance * zoomLevel
    const ratio = distance / Math.sqrt(camera.position.x ** 2 + camera.position.y ** 2 + camera.position.z ** 2)
    camera.position.multiplyScalar(ratio)
  }, [zoomLevel, camera])

  useEffect(() => {
    camera.position.set(2.5, 2, 2.5)
  }, [resetKey, camera])

  return null
}

function getModelForGeometry(geometry: string, material: string) {
  switch (geometry) {
    case "COVER":
    case "CIRCULAR_FLAT":
    case "CMR":
      return <CircularFlangeModel material={material} />
    case "SQUARE_FLAT":
      return <SquareFlangeModel material={material} />
    case "CPR_FLAT":
    case "STRAIGHT":
    case "BENT":
    default:
      return <RectangularSpacerModel material={material} />
  }
}

export default function ThreeCanvas({ geometry, material, zoomLevel, resetKey, productSlug, wgSize, onNoGlbAvailable }: ThreeCanvasProps) {
  const [useFallback, setUseFallback] = useState(false)

  const handleFallback = () => {
    setUseFallback(true)
    // Notify parent that no GLB is available - switch to image view
    if (onNoGlbAvailable) {
      onNoGlbAvailable()
    }
  }

  // Reset fallback when geometry changes
  useEffect(() => {
    setUseFallback(false)
  }, [geometry, wgSize, productSlug])

  return (
    <Canvas>
      <PerspectiveCamera makeDefault position={[2.5, 2, 2.5]} fov={45} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1.2} castShadow />
      <directionalLight position={[-5, 5, -5]} intensity={0.4} />
      <spotLight position={[0, 10, 0]} intensity={0.3} angle={0.5} penumbra={1} />
      <Center>
        {!useFallback && (
          <ModelLoader 
            productSlug={productSlug}
            geometry={geometry}
            wgSize={wgSize}
            material={material}
            onFallback={handleFallback}
          />
        )}
        {useFallback && getModelForGeometry(geometry, material)}
      </Center>
      <OrbitControls
        enableZoom
        enablePan
        minDistance={1.5}
        maxDistance={8}
        zoomSpeed={0.5}
        rotateSpeed={0.5}
        panSpeed={0.5}
        touches={{ ONE: 1, TWO: 2 }}
      />
      <CameraController zoomLevel={zoomLevel} resetKey={resetKey} />
    </Canvas>
  )
}
