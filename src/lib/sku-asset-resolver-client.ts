/**
 * SKU-BASED ASSET RESOLVER - CLIENT UTILITIES
 * 
 * Client-safe utilities for resolving asset paths based on SKU IDs.
 * No Node.js APIs - safe to use in client components.
 */

export interface SkuAssetPaths {
  sku: string;
  baseDir: string;
  modelsDir: string;
  imagesDir: string;
  model: string | null;
  images: string[];
  thumbnail: string | null;
}

/**
 * Constructs the base directory path for a SKU
 */
export function getSkuBaseDir(sku: string): string {
  return `/assets/products/${sku}`;
}

/**
 * Constructs the models directory path for a SKU
 */
export function getSkuModelsDir(sku: string): string {
  return `${getSkuBaseDir(sku)}/models`;
}

/**
 * Constructs the images directory path for a SKU
 */
export function getSkuImagesDir(sku: string): string {
  return `${getSkuBaseDir(sku)}/images`;
}

/**
 * Generates the expected model path for a SKU
 * Defaults to .glb extension, but can check for .gltf as well
 */
export function getSkuModelPath(sku: string, filename?: string): string {
  const modelsDir = getSkuModelsDir(sku);
  const file = filename || 'product.glb';
  return `${modelsDir}/${file}`;
}

/**
 * Generates the expected image path for a SKU
 */
export function getSkuImagePath(sku: string, filename: string): string {
  const imagesDir = getSkuImagesDir(sku);
  return `${imagesDir}/${filename}`;
}

/**
 * Generates the expected thumbnail path for a SKU
 */
export function getSkuThumbnailPath(sku: string, filename?: string): string {
  const imagesDir = getSkuImagesDir(sku);
  const file = filename || 'thumbnail.jpg';
  return `${imagesDir}/${file}`;
}

/**
 * Checks if an asset exists by making a HEAD request
 */
export async function checkAssetExists(path: string): Promise<boolean> {
  try {
    const response = await fetch(path, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Scans and resolves all assets for a given SKU
 * This function checks which files actually exist
 */
export async function resolveSkuAssets(sku: string): Promise<SkuAssetPaths> {
  const baseDir = getSkuBaseDir(sku);
  const modelsDir = getSkuModelsDir(sku);
  const imagesDir = getSkuImagesDir(sku);

  // Check for model files
  let model: string | null = null;
  const modelExtensions = ['product.glb', 'product.gltf', `${sku}.glb`, `${sku}.gltf`];
  
  for (const filename of modelExtensions) {
    const path = `${modelsDir}/${filename}`;
    if (await checkAssetExists(path)) {
      model = path;
      break;
    }
  }

  // Check for images
  const images: string[] = [];
  const imageFilenames = [
    'thumbnail.jpg',
    'thumbnail.png',
    'thumbnail.webp',
    'image-1.jpg',
    'image-2.jpg',
    'image-3.jpg',
    `${sku}.jpg`,
    `${sku}.png`,
  ];

  for (const filename of imageFilenames) {
    const path = `${imagesDir}/${filename}`;
    if (await checkAssetExists(path)) {
      images.push(path);
    }
  }

  const thumbnail = images.length > 0 ? images[0] : null;

  return {
    sku,
    baseDir,
    modelsDir,
    imagesDir,
    model,
    images,
    thumbnail,
  };
}

/**
 * Generates the dynamic route path for a SKU detail page
 */
export function getSkuDetailRoute(sku: string): string {
  return `/inventory/${sku}`;
}

/**
 * Extracts SKU from a route parameter
 */
export function extractSkuFromRoute(routeSku: string): string {
  return decodeURIComponent(routeSku);
}

/**
 * Validates if a string is a valid SKU format
 * Customize this based on your SKU naming convention
 */
export function isValidSku(sku: string): boolean {
  // Example: SKU-001, PROD-123, etc.
  return /^[A-Z0-9\-_]+$/i.test(sku);
}

/**
 * Auto-resolve asset paths from product data
 * If model_url or image_url are not set, generate them from SKU
 */
export function autoResolveProductAssets(product: {
  sku: string;
  modelPath?: string;
  images?: string[];
  thumbnail?: string;
}): {
  modelPath: string;
  images: string[];
  thumbnail: string;
} {
  return {
    modelPath: product.modelPath || getSkuModelPath(product.sku),
    images: product.images && product.images.length > 0
      ? product.images
      : [getSkuThumbnailPath(product.sku)],
    thumbnail: product.thumbnail || getSkuThumbnailPath(product.sku),
  };
}
