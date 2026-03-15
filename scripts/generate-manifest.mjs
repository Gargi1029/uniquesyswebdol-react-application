#!/usr/bin/env node

/**
 * Generate Asset Manifest Script
 * 
 * This script scans the public directory for images and 3D models,
 * matches them with products from data/products.json,
 * and generates data/manifest.json
 * 
 * Usage: node scripts/generate-manifest.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

// Configuration
const CONFIG = {
  imageExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
  modelExtensions: ['.glb', '.gltf'],
  publicDir: path.join(rootDir, 'public'),
  dataDir: path.join(rootDir, 'data'),
};

/**
 * Recursively scan directory for files
 */
function scanDirectory(dirPath, extensions, baseDir = dirPath) {
  const assets = [];

  if (!fs.existsSync(dirPath)) {
    console.warn(`⚠️  Directory not found: ${dirPath}`);
    return assets;
  }

  const items = fs.readdirSync(dirPath);

  for (const item of items) {
    const fullPath = path.join(dirPath, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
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
          type: CONFIG.imageExtensions.includes(ext) ? 'image' : 'model',
          size: stat.size,
        });
      }
    }
  }

  return assets;
}

/**
 * Match products with their assets
 */
function matchProductAssets(products, assets) {
  return products.map((product) => {
    // Find model file
    const model = assets.models.find(
      (m) => m.id === product.id || m.id === product.slug
    );

    if (model) {
      product.modelPath = model.path;
    }

    // Match images by product ID/slug prefix
    const productImages = assets.images.filter(
      (img) => img.id.startsWith(product.id) || img.id.startsWith(product.slug)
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
 * Main function
 */
async function generateManifest() {
  console.log('🚀 Generating asset manifest...\n');

  // 1. Scan for assets
  console.log('📂 Scanning for assets...');
  const imagesDir = path.join(CONFIG.publicDir, 'images');
  const modelsDir = path.join(CONFIG.publicDir, 'models');

  const images = scanDirectory(imagesDir, CONFIG.imageExtensions, CONFIG.publicDir);
  const models = scanDirectory(modelsDir, CONFIG.modelExtensions, CONFIG.publicDir);

  console.log(`   ✓ Found ${images.length} images`);
  console.log(`   ✓ Found ${models.length} 3D models\n`);

  // 2. Load product data
  console.log('📦 Loading product data...');
  const productsPath = path.join(CONFIG.dataDir, 'products.json');
  const categoriesPath = path.join(CONFIG.dataDir, 'categories.json');

  let products = [];
  let categories = [];

  try {
    products = JSON.parse(fs.readFileSync(productsPath, 'utf-8'));
    console.log(`   ✓ Loaded ${products.length} products`);
  } catch (error) {
    console.warn('   ⚠️  No products.json found, using empty array');
  }

  try {
    categories = JSON.parse(fs.readFileSync(categoriesPath, 'utf-8'));
    console.log(`   ✓ Loaded ${categories.length} categories\n`);
  } catch (error) {
    console.warn('   ⚠️  No categories.json found, using empty array\n');
  }

  // 3. Match assets with products
  console.log('🔗 Matching assets with products...');
  const enrichedProducts = matchProductAssets(products, { images, models });
  const productsWithModels = enrichedProducts.filter((p) => p.modelPath).length;
  console.log(`   ✓ ${productsWithModels} products matched with 3D models\n`);

  // 4. Generate manifest
  const manifest = {
    version: '1.0.0',
    lastUpdated: new Date().toISOString(),
    products: enrichedProducts,
    categories,
    assets: {
      images,
      models,
    },
    stats: {
      totalProducts: enrichedProducts.length,
      totalCategories: categories.length,
      totalImages: images.length,
      totalModels: models.length,
      productsWithModels,
    },
  };

  // 5. Save manifest
  console.log('💾 Saving manifest...');
  const manifestPath = path.join(CONFIG.dataDir, 'manifest.json');

  // Ensure data directory exists
  if (!fs.existsSync(CONFIG.dataDir)) {
    fs.mkdirSync(CONFIG.dataDir, { recursive: true });
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`   ✓ Manifest saved to ${manifestPath}\n`);

  // 6. Summary
  console.log('✅ Manifest generation complete!\n');
  console.log('📊 Summary:');
  console.log(`   Products: ${manifest.stats.totalProducts}`);
  console.log(`   Categories: ${manifest.stats.totalCategories}`);
  console.log(`   Images: ${manifest.stats.totalImages}`);
  console.log(`   3D Models: ${manifest.stats.totalModels}`);
  console.log(`   Products with 3D: ${manifest.stats.productsWithModels}\n`);
}

// Run the script
generateManifest().catch((error) => {
  console.error('❌ Error generating manifest:', error);
  process.exit(1);
});
