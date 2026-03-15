// ======================
// ASSET SCANNER UTILITY
// ======================
// This utility scans the public directory for images and GLB files
// and generates a manifest.json file

import fs from 'fs';
import path from 'path';
import { Product, Category, ProductManifest, AssetReference } from '@/src/types/product.types';

interface ScanOptions {
  imageExtensions?: string[];
  modelExtensions?: string[];
  publicDir?: string;
}

const DEFAULT_OPTIONS: Required<ScanOptions> = {
  imageExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
  modelExtensions: ['.glb', '.gltf'],
  publicDir: 'public',
};

/**
 * Scans a directory recursively and returns all files matching the extensions
 */
function scanDirectory(
  dirPath: string,
  extensions: string[],
  baseDir: string = dirPath
): AssetReference[] {
  const assets: AssetReference[] = [];

  if (!fs.existsSync(dirPath)) {
    console.warn(`Directory not found: ${dirPath}`);
    return assets;
  }

  const items = fs.readdirSync(dirPath);

  for (const item of items) {
    const fullPath = path.join(dirPath, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      // Recursively scan subdirectories
      assets.push(...scanDirectory(fullPath, extensions, baseDir));
    } else if (stat.isFile()) {
      const ext = path.extname(item).toLowerCase();
      if (extensions.includes(ext)) {
        const relativePath = path.relative(baseDir, fullPath);
        const publicPath = '/' + relativePath.replace(/\\/g, '/');
        
        assets.push({
          id: path.parse(item).name,
          name: item,
          path: publicPath,
          type: extensions === DEFAULT_OPTIONS.imageExtensions ? 'image' : 'model',
          size: stat.size,
        });
      }
    }
  }

  return assets;
}

/**
 * Scans the public directory for all assets (images and models)
 */
export function scanAssets(options: ScanOptions = {}): {
  images: AssetReference[];
  models: AssetReference[];
} {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const publicPath = path.join(process.cwd(), opts.publicDir);

  const imagesDir = path.join(publicPath, 'images');
  const modelsDir = path.join(publicPath, 'models');

  const images = scanDirectory(imagesDir, opts.imageExtensions, publicPath);
  const models = scanDirectory(modelsDir, opts.modelExtensions, publicPath);

  return { images, models };
}

/**
 * Matches products with their corresponding assets based on ID/slug
 */
export function matchProductAssets(
  products: Product[],
  assets: { images: AssetReference[]; models: AssetReference[] }
): Product[] {
  return products.map((product) => {
    // Find model file
    const model = assets.models.find(
      (m) => m.id === product.id || m.id === product.slug
    );

    if (model) {
      product.modelPath = model.path;
    }

    // Match images by product ID/slug prefix
    const productImages = assets.images.filter((img) =>
      img.id.startsWith(product.id) || img.id.startsWith(product.slug)
    );

    if (productImages.length > 0) {
      product.images = productImages.map((img) => img.path);
      if (!product.thumbnail && productImages[0]) {
        product.thumbnail = productImages[0].path;
      }
    }

    return product;
  });
}

/**
 * Generates a complete product manifest from existing data and scanned assets
 */
export async function generateManifest(
  products: Product[],
  categories: Category[]
): Promise<ProductManifest> {
  const assets = scanAssets();
  const enrichedProducts = matchProductAssets(products, assets);

  const manifest: ProductManifest = {
    version: '1.0.0',
    lastUpdated: new Date().toISOString(),
    products: enrichedProducts,
    categories,
    assets,
  };

  return manifest;
}

/**
 * Saves the manifest to a JSON file
 */
export function saveManifest(
  manifest: ProductManifest,
  outputPath: string = 'data/manifest.json'
): void {
  const fullPath = path.join(process.cwd(), outputPath);
  const dir = path.dirname(fullPath);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(fullPath, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`✅ Manifest saved to ${outputPath}`);
}

/**
 * Loads the manifest from a JSON file
 */
export function loadManifest(
  inputPath: string = 'data/manifest.json'
): ProductManifest | null {
  try {
    const fullPath = path.join(process.cwd(), inputPath);
    const content = fs.readFileSync(fullPath, 'utf-8');
    return JSON.parse(content) as ProductManifest;
  } catch (error) {
    console.error('Failed to load manifest:', error);
    return null;
  }
}
