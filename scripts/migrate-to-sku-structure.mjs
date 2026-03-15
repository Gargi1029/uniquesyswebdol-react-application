#!/usr/bin/env node

/**
 * MIGRATION SCRIPT: Flat to SKU-Based Structure
 * 
 * This script migrates assets from a flat /public/GLB/ structure
 * to the new SKU-based /public/assets/products/[SKU]/ structure
 * 
 * Usage: node scripts/migrate-to-sku-structure.mjs
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

// Configuration
const CONFIG = {
  oldGlbDir: path.join(rootDir, 'public', 'GLB file'),
  oldImagesDir: path.join(rootDir, 'public', 'images'),
  newAssetsDir: path.join(rootDir, 'public', 'assets', 'products'),
  productsJson: path.join(rootDir, 'data', 'products.json'),
  dryRun: false, // Set to true to preview without moving files
};

console.log('🚀 Starting migration to SKU-based structure...\n');

/**
 * Load products from JSON
 */
async function loadProducts() {
  try {
    const content = await fs.readFile(CONFIG.productsJson, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('❌ Failed to load products.json:', error.message);
    process.exit(1);
  }
}

/**
 * Create SKU directory structure
 */
async function createSkuDirectory(sku) {
  const skuDir = path.join(CONFIG.newAssetsDir, sku);
  const modelsDir = path.join(skuDir, 'models');
  const imagesDir = path.join(skuDir, 'images');

  if (CONFIG.dryRun) {
    console.log(`  [DRY RUN] Would create: ${skuDir}`);
    return { skuDir, modelsDir, imagesDir };
  }

  await fs.mkdir(modelsDir, { recursive: true });
  await fs.mkdir(imagesDir, { recursive: true });
  
  return { skuDir, modelsDir, imagesDir };
}

/**
 * Find and move GLB file for a product
 */
async function migrateModel(product, modelsDir) {
  if (!product.modelPath) return null;

  const oldPath = path.join(rootDir, 'public', product.modelPath);
  
  try {
    await fs.access(oldPath);
    
    const newPath = path.join(modelsDir, 'product.glb');
    
    if (CONFIG.dryRun) {
      console.log(`    [DRY RUN] Would move model: ${oldPath} → ${newPath}`);
      return `/assets/products/${product.sku}/models/product.glb`;
    }
    
    await fs.copyFile(oldPath, newPath);
    console.log(`    ✓ Moved model: ${path.basename(oldPath)}`);
    
    return `/assets/products/${product.sku}/models/product.glb`;
  } catch (error) {
    console.log(`    ⚠️  Model not found: ${oldPath}`);
    return null;
  }
}

/**
 * Find and move images for a product
 */
async function migrateImages(product, imagesDir) {
  if (!product.images || product.images.length === 0) return [];

  const newImagePaths = [];

  for (let i = 0; i < product.images.length; i++) {
    const imagePath = product.images[i];
    const oldPath = path.join(rootDir, 'public', imagePath);
    
    try {
      await fs.access(oldPath);
      
      const ext = path.extname(imagePath);
      const newFilename = i === 0 ? `thumbnail${ext}` : `image-${i}${ext}`;
      const newPath = path.join(imagesDir, newFilename);
      
      if (CONFIG.dryRun) {
        console.log(`    [DRY RUN] Would move image: ${oldPath} → ${newPath}`);
        newImagePaths.push(`/assets/products/${product.sku}/images/${newFilename}`);
        continue;
      }
      
      await fs.copyFile(oldPath, newPath);
      console.log(`    ✓ Moved image: ${path.basename(oldPath)} → ${newFilename}`);
      
      newImagePaths.push(`/assets/products/${product.sku}/images/${newFilename}`);
    } catch (error) {
      console.log(`    ⚠️  Image not found: ${oldPath}`);
    }
  }

  return newImagePaths;
}

/**
 * Update products.json with new paths
 */
async function updateProductsJson(products) {
  if (CONFIG.dryRun) {
    console.log('\n[DRY RUN] Would update products.json');
    return;
  }

  const backupPath = CONFIG.productsJson + '.backup';
  await fs.copyFile(CONFIG.productsJson, backupPath);
  console.log(`\n✓ Created backup: ${backupPath}`);

  await fs.writeFile(
    CONFIG.productsJson,
    JSON.stringify(products, null, 2),
    'utf-8'
  );
  console.log('✓ Updated products.json with new paths');
}

/**
 * Main migration logic
 */
async function migrate() {
  const products = await loadProducts();
  console.log(`📦 Found ${products.length} products\n`);

  const stats = {
    total: products.length,
    migrated: 0,
    noSku: 0,
    modelsMoved: 0,
    imagesMoved: 0,
    errors: 0,
  };

  for (const product of products) {
    // Skip products without SKU
    if (!product.sku) {
      console.log(`⊘ Skipping ${product.name}: No SKU assigned`);
      stats.noSku++;
      continue;
    }

    console.log(`\n📦 Processing: ${product.name} (SKU: ${product.sku})`);

    try {
      // Create directory structure
      const { modelsDir, imagesDir } = await createSkuDirectory(product.sku);

      // Migrate model
      const newModelPath = await migrateModel(product, modelsDir);
      if (newModelPath) {
        product.modelPath = newModelPath;
        stats.modelsMoved++;
      }

      // Migrate images
      const newImagePaths = await migrateImages(product, imagesDir);
      if (newImagePaths.length > 0) {
        product.images = newImagePaths;
        product.thumbnail = newImagePaths[0];
        stats.imagesMoved += newImagePaths.length;
      }

      stats.migrated++;
      console.log(`  ✓ Successfully migrated ${product.sku}`);
    } catch (error) {
      console.error(`  ❌ Error migrating ${product.sku}:`, error.message);
      stats.errors++;
    }
  }

  // Update products.json
  await updateProductsJson(products);

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 MIGRATION SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total products:        ${stats.total}`);
  console.log(`Successfully migrated: ${stats.migrated}`);
  console.log(`Products without SKU:  ${stats.noSku}`);
  console.log(`Models moved:          ${stats.modelsMoved}`);
  console.log(`Images moved:          ${stats.imagesMoved}`);
  console.log(`Errors:                ${stats.errors}`);
  console.log('='.repeat(60));

  if (CONFIG.dryRun) {
    console.log('\n⚠️  DRY RUN MODE: No files were actually moved.');
    console.log('Set CONFIG.dryRun = false to perform the migration.');
  } else {
    console.log('\n✅ Migration complete!');
    console.log('\nNext steps:');
    console.log('1. Verify the new structure in /public/assets/products/');
    console.log('2. Test the application');
    console.log('3. Remove old /public/GLB file/ directory when ready');
  }
}

// Run migration
migrate().catch((error) => {
  console.error('\n❌ Migration failed:', error);
  process.exit(1);
});
