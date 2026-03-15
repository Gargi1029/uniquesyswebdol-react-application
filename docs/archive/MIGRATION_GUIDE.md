# SKU-Based Asset Structure Migration Guide

## 🎯 Overview

This guide explains the new SKU-based asset organization system and how to migrate from the old flat file structure.

---

## 📂 New Directory Structure

### Before (Old Structure)
```
/public
├── /GLB file/
│   ├── product1.glb
│   ├── product2.glb
│   └── product3.glb
└── /images/
    ├── product1-thumb.jpg
    ├── product1-1.jpg
    ├── product2-thumb.jpg
    └── ...
```

### After (SKU-Based Structure)
```
/public/assets/products/
├── /SKU-001/
│   ├── /models/
│   │   └── product.glb
│   └── /images/
│       ├── thumbnail.jpg
│       ├── image-1.jpg
│       └── image-2.jpg
├── /SKU-002/
│   ├── /models/
│   │   └── product.glb
│   └── /images/
│       └── thumbnail.jpg
└── /SKU-003/
    ├── /models/
    │   └── product.glb
    └── /images/
        ├── thumbnail.jpg
        └── image-1.jpg
```

---

## ✨ Benefits

### 1. **Easy Manual Management**
- Each product has its own dedicated folder
- Simply drop new files into the SKU folder
- No need to rename files or update paths in JSON
- Easy to find and replace assets

### 2. **Predictable Routing**
- URL structure: `/inventory/SKU-001`
- Dashboard cards link directly to SKU detail pages
- File paths auto-resolved from SKU

### 3. **Simplified Data Layer**
- Excel/CSV only needs SKU column
- Paths auto-generated: `/assets/products/${SKU}/models/product.glb`
- No need to store full URLs in database

### 4. **Future-Proof**
- Easy to add versioning: `/SKU-001/models/product-v2.glb`
- Room for additional asset types
- Scales to thousands of products

---

## 🚀 Migration Steps

### Step 1: Ensure Products Have SKU

Check your `data/products.json` and ensure all products have a `sku` field:

```json
{
  "id": "prod-001",
  "sku": "SKU-001",  ← REQUIRED
  "name": "Product Name",
  ...
}
```

### Step 2: Run Migration Script

```bash
# Dry run (preview without moving files)
node scripts/migrate-to-sku-structure.mjs

# Edit script and set dryRun = false, then run actual migration
node scripts/migrate-to-sku-structure.mjs
```

The script will:
- ✅ Create SKU-based folder structure
- ✅ Copy files to new locations
- ✅ Update products.json with new paths
- ✅ Create backup of original data

### Step 3: Verify Migration

1. Check new folder structure:
   ```bash
   ls public/assets/products/
   ```

2. Visit SKU detail page:
   ```
   http://localhost:3001/inventory/SKU-001
   ```

3. Check dashboard 3D model counter:
   ```
   http://localhost:3001/admin/dashboard-v2
   ```

### Step 4: Update Your Application

Use the new SKU-based components:

```typescript
// Old way
import DashboardAnalytics from '@/src/features/admin/components/DashboardAnalytics';

// New way (SKU-based)
import SkuDashboardAnalytics from '@/src/features/admin/components/SkuDashboardAnalytics';
```

### Step 5: Clean Up (Optional)

After verifying everything works:

```bash
# Remove old directories
rm -rf public/GLB\ file/
rm -rf public/images/
```

---

## 🔧 Working with SKU Structure

### Adding a New Product

1. **Create folder structure:**
   ```bash
   mkdir -p public/assets/products/SKU-NEW/models
   mkdir -p public/assets/products/SKU-NEW/images
   ```

2. **Add files:**
   ```bash
   # Add 3D model
   cp product.glb public/assets/products/SKU-NEW/models/

   # Add images
   cp thumbnail.jpg public/assets/products/SKU-NEW/images/
   cp image-1.jpg public/assets/products/SKU-NEW/images/
   ```

3. **Add product to data/products.json:**
   ```json
   {
     "id": "prod-new",
     "sku": "SKU-NEW",
     "name": "New Product",
     // Paths auto-resolve, no need to specify!
   }
   ```

### Updating Assets

Just replace files in the SKU folder:

```bash
# Update 3D model
cp new-product.glb public/assets/products/SKU-001/models/product.glb

# Update thumbnail
cp new-thumb.jpg public/assets/products/SKU-001/images/thumbnail.jpg
```

The system automatically detects changes!

### Using Excel/CSV Import

Your spreadsheet only needs these columns:

| sku     | name         | price | description      |
|---------|-------------|-------|------------------|
| SKU-001 | Product One | 99.99 | Description here |
| SKU-002 | Product Two | 149.99| Description here |

Assets are auto-resolved from the SKU!

---

## 📊 Dashboard Integration

### 3D Models Counter

The dashboard automatically scans SKU folders:

```typescript
// Checks: /assets/products/[SKU]/models/product.glb
const has3DModel = await checkSkuFolder(sku);
```

### Low Stock Links

Clicking "Low Stock" card routes to:
```
/admin/inventory?filter=low-stock
```

With SKU-specific details showing the exact folder path.

### Product Detail Pages

Each product card links to:
```
/inventory/SKU-001
```

Shows:
- ✅ 3D model preview
- ✅ All images
- ✅ Exact file paths
- ✅ Copy-to-clipboard buttons

---

## 🛠 API Endpoints

### Get SKU Assets
```typescript
GET /api/products/SKU-001/assets

Response:
{
  "sku": "SKU-001",
  "model": "/assets/products/SKU-001/models/product.glb",
  "images": [
    "/assets/products/SKU-001/images/thumbnail.jpg",
    "/assets/products/SKU-001/images/image-1.jpg"
  ]
}
```

### Upload Asset
```typescript
POST /api/products/SKU-001/upload
Content-Type: multipart/form-data

{
  file: [binary],
  type: "model" | "image"
}
```

---

## 📝 File Naming Conventions

### Models Directory
- **Primary:** `product.glb` (required)
- **Alternative:** `product.gltf`
- **SKU-named:** `SKU-001.glb`

### Images Directory
- **Thumbnail:** `thumbnail.jpg` (or `.png`, `.webp`)
- **Additional:** `image-1.jpg`, `image-2.jpg`, etc.
- **SKU-named:** `SKU-001.jpg`

---

## ⚠️ Troubleshooting

### Problem: 3D model not showing

**Check:**
1. File exists: `public/assets/products/SKU-001/models/product.glb`
2. File permissions are readable
3. SKU is correct in products.json
4. Clear browser cache and refresh

### Problem: Images not loading

**Check:**
1. Images exist in: `public/assets/products/SKU-001/images/`
2. File extensions are lowercase: `.jpg`, `.png` (not `.JPG`)
3. No special characters in filenames

### Problem: Migration failed

**Solution:**
1. Restore from backup: `products.json.backup`
2. Check console output for specific errors
3. Ensure all products have valid SKUs
4. Run in dry-run mode first to preview

---

## 🎓 Best Practices

1. **Always assign SKUs** before creating folders
2. **Use consistent naming:** SKU-001, SKU-002, etc.
3. **Keep one model per SKU** (use `product.glb`)
4. **Optimize images** before uploading (WebP recommended)
5. **Test in detail page** before deploying

---

## 📚 Related Files

- **Asset Resolver:** `src/lib/sku-asset-resolver.ts`
- **Dashboard:** `src/features/admin/components/SkuDashboardAnalytics.tsx`
- **Detail Page:** `app/inventory/[sku]/page.tsx`
- **Migration Script:** `scripts/migrate-to-sku-structure.mjs`
- **React Hooks:** `src/features/admin/hooks/useSkuAssets.ts`

---

## 🤝 Need Help?

Check the SKU detail page for any product to see:
- ✅ Expected file structure
- ✅ Current asset status
- ✅ Exact paths for files

Visit: `http://localhost:3001/inventory/YOUR-SKU`

---

**Last Updated:** January 24, 2026
