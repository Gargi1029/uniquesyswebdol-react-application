'use client';

import { useState, useEffect, useCallback } from 'react';

export interface AssetLoadingState {
  isLoading: boolean;
  isLoaded: boolean;
  error: string | null;
  progress: number;
}

export interface AssetPaths {
  model: string | null;
  image: string | null;
  exists: {
    model: boolean;
    image: boolean;
  };
}

/**
 * Centralized asset loader hook for products
 * Implements strict ID-based mapping: productId -> /public/products/productId.{glb,webp}
 * 
 * @param productId - The product ID used for strict file mapping
 * @param options - Configuration options for asset loading
 */
export function useAssetLoader(
  productId: string,
  options?: {
    baseDir?: string;
    autoLoad?: boolean;
    imageFormat?: 'webp' | 'jpg' | 'png';
    modelFormat?: 'glb' | 'gltf';
  }
) {
  const {
    baseDir = '/products',
    autoLoad = false,
    imageFormat = 'webp',
    modelFormat = 'glb',
  } = options || {};

  const [modelState, setModelState] = useState<AssetLoadingState>({
    isLoading: false,
    isLoaded: false,
    error: null,
    progress: 0,
  });

  const [imageState, setImageState] = useState<AssetLoadingState>({
    isLoading: false,
    isLoaded: false,
    error: null,
    progress: 0,
  });

  const [assetPaths, setAssetPaths] = useState<AssetPaths>({
    model: null,
    image: null,
    exists: {
      model: false,
      image: false,
    },
  });

  // Generate paths based on strict ID mapping
  useEffect(() => {
    if (!productId) return;

    const modelPath = `${baseDir}/${productId}.${modelFormat}`;
    const imagePath = `${baseDir}/${productId}.${imageFormat}`;

    setAssetPaths({
      model: modelPath,
      image: imagePath,
      exists: {
        model: false,
        image: false,
      },
    });
  }, [productId, baseDir, modelFormat, imageFormat]);

  /**
   * Check if an asset exists by attempting to fetch its HEAD
   */
  const checkAssetExists = useCallback(
    async (path: string, type: 'model' | 'image'): Promise<boolean> => {
      try {
        const response = await fetch(path, { method: 'HEAD' });
        const exists = response.ok;

        setAssetPaths((prev) => ({
          ...prev,
          exists: {
            ...prev.exists,
            [type]: exists,
          },
        }));

        return exists;
      } catch (error) {
        setAssetPaths((prev) => ({
          ...prev,
          exists: {
            ...prev.exists,
            [type]: false,
          },
        }));
        return false;
      }
    },
    []
  );

  /**
   * Load 3D model with progress tracking
   */
  const loadModel = useCallback(async () => {
    if (!assetPaths.model) return;

    setModelState({
      isLoading: true,
      isLoaded: false,
      error: null,
      progress: 0,
    });

    try {
      // Check if model exists first
      const exists = await checkAssetExists(assetPaths.model, 'model');
      
      if (!exists) {
        throw new Error(`Model not found: ${assetPaths.model}`);
      }

      // Simulate progressive loading with XMLHttpRequest for progress tracking
      const xhr = new XMLHttpRequest();
      
      await new Promise<void>((resolve, reject) => {
        xhr.open('GET', assetPaths.model!, true);
        xhr.responseType = 'blob';

        xhr.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentComplete = (event.loaded / event.total) * 100;
            setModelState((prev) => ({
              ...prev,
              progress: percentComplete,
            }));
          }
        };

        xhr.onload = () => {
          if (xhr.status === 200) {
            setModelState({
              isLoading: false,
              isLoaded: true,
              error: null,
              progress: 100,
            });
            resolve();
          } else {
            reject(new Error(`Failed to load model: ${xhr.statusText}`));
          }
        };

        xhr.onerror = () => {
          reject(new Error('Network error while loading model'));
        };

        xhr.send();
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load model';
      setModelState({
        isLoading: false,
        isLoaded: false,
        error: errorMessage,
        progress: 0,
      });
    }
  }, [assetPaths.model, checkAssetExists]);

  /**
   * Load image with progress tracking
   */
  const loadImage = useCallback(async () => {
    if (!assetPaths.image) return;

    setImageState({
      isLoading: true,
      isLoaded: false,
      error: null,
      progress: 0,
    });

    try {
      // Check if image exists first
      const exists = await checkAssetExists(assetPaths.image, 'image');
      
      if (!exists) {
        throw new Error(`Image not found: ${assetPaths.image}`);
      }

      // Load image with progress simulation
      const img = new Image();
      
      await new Promise<void>((resolve, reject) => {
        // Simulate progress (images don't have native progress events)
        const progressInterval = setInterval(() => {
          setImageState((prev) => {
            const newProgress = Math.min(prev.progress + 10, 90);
            return { ...prev, progress: newProgress };
          });
        }, 50);

        img.onload = () => {
          clearInterval(progressInterval);
          setImageState({
            isLoading: false,
            isLoaded: true,
            error: null,
            progress: 100,
          });
          resolve();
        };

        img.onerror = () => {
          clearInterval(progressInterval);
          reject(new Error('Failed to load image'));
        };

        img.src = assetPaths.image!;
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load image';
      setImageState({
        isLoading: false,
        isLoaded: false,
        error: errorMessage,
        progress: 0,
      });
    }
  }, [assetPaths.image, checkAssetExists]);

  /**
   * Load all assets (model + image)
   */
  const loadAllAssets = useCallback(async () => {
    await Promise.all([loadModel(), loadImage()]);
  }, [loadModel, loadImage]);

  /**
   * Verify asset existence without loading
   */
  const verifyAssets = useCallback(async () => {
    if (assetPaths.model) {
      await checkAssetExists(assetPaths.model, 'model');
    }
    if (assetPaths.image) {
      await checkAssetExists(assetPaths.image, 'image');
    }
  }, [assetPaths, checkAssetExists]);

  // Auto-load if enabled
  useEffect(() => {
    if (autoLoad && productId) {
      loadAllAssets();
    }
  }, [autoLoad, productId, loadAllAssets]);

  // Verify assets on mount
  useEffect(() => {
    if (productId) {
      verifyAssets();
    }
  }, [productId, verifyAssets]);

  return {
    // Asset paths
    paths: assetPaths,
    
    // Loading states
    model: modelState,
    image: imageState,
    
    // Combined state
    isLoading: modelState.isLoading || imageState.isLoading,
    isAllLoaded: modelState.isLoaded && imageState.isLoaded,
    hasErrors: !!modelState.error || !!imageState.error,
    overallProgress: (modelState.progress + imageState.progress) / 2,
    
    // Actions
    loadModel,
    loadImage,
    loadAllAssets,
    verifyAssets,
  };
}

/**
 * Hook for batch loading multiple products
 */
export function useBatchAssetLoader(productIds: string[]) {
  const [loadingStates, setLoadingStates] = useState<Record<string, {
    model: AssetLoadingState;
    image: AssetLoadingState;
    exists: AssetPaths['exists'];
  }>>({});

  const loadProduct = useCallback(async (productId: string) => {
    // Implementation for batch loading
    // This can be expanded based on requirements
    return productId;
  }, []);

  return {
    loadingStates,
    loadProduct,
  };
}
