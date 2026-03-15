'use client';

import { Canvas } from '@react-three/fiber';
import { 
  OrbitControls, 
  PerspectiveCamera, 
  useGLTF,
  Center,
  Html,
  useProgress
} from '@react-three/drei';
import React from 'react';
import { Suspense, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import * as THREE from 'three';

class ModelErrorBoundary extends React.Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('3D model failed to render:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-center p-6">
            <p className="text-sm font-medium text-gray-700">Unable to load 3D model</p>
            <p className="text-xs text-gray-500 mt-1">Please verify the model path or upload a valid `.glb` file.</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// ======================
// LOADING COMPONENT
// ======================

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-2">
        <div className="h-2 w-48 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-sm text-gray-600">{progress.toFixed(0)}% loaded</p>
      </div>
    </Html>
  );
}

// ======================
// 3D MODEL COMPONENT
// ======================

interface ModelProps {
  modelPath: string;
  scale?: number;
  autoRotate?: boolean;
}

function Model({ modelPath, scale = 1, autoRotate = false }: ModelProps) {
  const { scene } = useGLTF(modelPath);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (scene) {
      // Traverse the scene and ensure materials are set up correctly
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          if (mesh.material) {
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((mat) => {
                mat.needsUpdate = true;
              });
            } else {
              mesh.material.needsUpdate = true;
            }
          }
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
      });
    }
  }, [scene]);

  if (error) {
    return (
      <Html center>
        <div className="bg-red-100 text-red-700 p-4 rounded-lg">
          <p className="font-semibold">Failed to load model</p>
          <p className="text-sm">{error}</p>
        </div>
      </Html>
    );
  }

  return (
    <Center>
      <primitive 
        object={scene} 
        scale={scale}
        rotation={[0, autoRotate ? Math.PI / 4 : 0, 0]}
      />
    </Center>
  );
}

// ======================
// PRODUCT VIEWER COMPONENT
// ======================

interface ProductViewerProps {
  modelPath?: string;
  className?: string;
  autoRotate?: boolean;
  enableZoom?: boolean;
  showControls?: boolean;
  backgroundColor?: string;
  cameraPosition?: [number, number, number];
  scale?: number;
}

export default function ProductViewer({
  modelPath,
  className = '',
  autoRotate = true,
  enableZoom = true,
  showControls = true,
  backgroundColor = '#f5f5f5',
  cameraPosition = [0, 0, 5],
  scale = 1,
}: ProductViewerProps) {
  if (!modelPath) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className}`}>
        <div className="text-center p-8">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
          <p className="mt-2 text-sm text-gray-500">No 3D model available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} style={{ backgroundColor }}>
      <ModelErrorBoundary>
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={cameraPosition} />
          
          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <spotLight
            position={[-10, 10, -5]}
            intensity={0.3}
            angle={0.3}
            penumbra={1}
          />

          {/* 3D Model with Suspense */}
          <Suspense fallback={<Loader />}>
            <Model modelPath={modelPath} scale={scale} autoRotate={autoRotate} />
          </Suspense>

          {/* Controls */}
          {showControls && (
            <OrbitControls
              enableZoom={enableZoom}
              enablePan={false}
              autoRotate={autoRotate}
              autoRotateSpeed={1}
              minDistance={2}
              maxDistance={10}
            />
          )}
        </Canvas>
      </ModelErrorBoundary>

      {/* Control Instructions */}
      {showControls && (
        <div className="absolute bottom-4 left-4 bg-black/50 text-white text-xs px-3 py-2 rounded-lg backdrop-blur-sm">
          <p>🖱️ Click + Drag to rotate</p>
          {enableZoom && <p>🔍 Scroll to zoom</p>}
        </div>
      )}
    </div>
  );
}

// ======================
// PRELOAD UTILITY
// ======================

/**
 * Preloads a GLB model for instant loading
 */
export function preloadModel(modelPath: string) {
  if (typeof window !== 'undefined' && modelPath) {
    if (!/\.(glb|gltf)(\?.*)?$/i.test(modelPath)) {
      return;
    }

    try {
      const preloadResult = (useGLTF.preload as unknown as (path: string) => Promise<unknown> | void)(modelPath);
      if (preloadResult && typeof (preloadResult as Promise<unknown>).catch === 'function') {
        ;(preloadResult as Promise<unknown>).catch((error) => {
          console.warn('GLTF preload failed:', error);
        });
      }
    } catch (error) {
      console.warn('GLTF preload failed:', error);
    }
  }
}

/**
 * Hook to preload models on hover
 */
export function useModelPreload(modelPath?: string, enabled = true) {
  const handleMouseEnter = () => {
    if (enabled && modelPath) {
      preloadModel(modelPath);
    }
  };

  return { onMouseEnter: handleMouseEnter };
}
