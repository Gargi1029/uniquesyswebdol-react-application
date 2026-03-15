'use client';

import { useCallback, useEffect, useState } from 'react';
import { SkuAssetPaths, resolveSkuAssets, getSkuModelPath, getSkuThumbnailPath } from '@/src/lib/sku-asset-resolver-client';

interface UseSkuAssetsReturn extends SkuAssetPaths {
  isLoading: boolean;
  error: string | null;
  hasModel: boolean;
  hasImages: boolean;
  refresh: () => Promise<void>;
}

/**
 * React hook to fetch and manage assets for a specific SKU
 * 
 * @param sku - The SKU ID
 * @param autoLoad - Whether to automatically load assets on mount
 * @returns Asset paths and loading state
 */
export function useSkuAssets(sku: string, autoLoad = true): UseSkuAssetsReturn {
  const [assets, setAssets] = useState<SkuAssetPaths>({
    sku,
    baseDir: `/assets/products/${sku}`,
    modelsDir: `/assets/products/${sku}/models`,
    imagesDir: `/assets/products/${sku}/images`,
    model: null,
    images: [],
    thumbnail: null,
  });
  
  const [isLoading, setIsLoading] = useState(autoLoad);
  const [error, setError] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const resolved = await resolveSkuAssets(sku);
      setAssets(resolved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assets');
      console.error('Asset loading error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [sku]);

  useEffect(() => {
    if (autoLoad && sku) {
      loadAssets();
    }
  }, [autoLoad, loadAssets, sku]);

  return {
    ...assets,
    isLoading,
    error,
    hasModel: assets.model !== null,
    hasImages: assets.images.length > 0,
    refresh: loadAssets,
  };
}

/**
 * Hook to check if a specific SKU has a 3D model
 * Optimized for dashboard counters
 */
export function useHasSkuModel(sku: string): {
  hasModel: boolean;
  isLoading: boolean;
  modelPath: string | null;
} {
  const [hasModel, setHasModel] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [modelPath, setModelPath] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const checkModel = async () => {
      try {
        const path = getSkuModelPath(sku);
        const response = await fetch(path, { method: 'HEAD' });
        
        if (mounted) {
          const exists = response.ok;
          setHasModel(exists);
          setModelPath(exists ? path : null);
        }
      } catch {
        if (mounted) {
          setHasModel(false);
          setModelPath(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    checkModel();

    return () => {
      mounted = false;
    };
  }, [sku]);

  return { hasModel, isLoading, modelPath };
}

/**
 * Hook to get expected asset paths (doesn't check if they exist)
 * Use this when you want to display the expected path structure
 */
export function useExpectedSkuPaths(sku: string) {
  return {
    model: getSkuModelPath(sku),
    thumbnail: getSkuThumbnailPath(sku),
    alternativeModels: [
      getSkuModelPath(sku, 'product.glb'),
      getSkuModelPath(sku, 'product.gltf'),
      getSkuModelPath(sku, `${sku}.glb`),
    ],
  };
}
