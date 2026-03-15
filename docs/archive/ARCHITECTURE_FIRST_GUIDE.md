# Architecture-First Builder - Implementation Guide

## Overview

This Next.js 15 application implements a **dual-purpose architecture** featuring:
1. **Product Showcase** - High-performance 3D product visualization
2. **Admin Dashboard** - Comprehensive data management system

## 🏗️ Core Architecture Principles

### 1. Asset & Data Architecture

#### Strict ID-Based Mapping
Every product follows this convention:
```
Product ID: "chair-01"
├── Model: /public/products/chair-01.glb
└── Image: /public/products/chair-01.webp
```

#### Centralized Asset Loader
**Location:** `/hooks/use-asset-loader.ts`

```typescript
const { paths, model, image, loadAllAssets } = useAssetLoader('chair-01');
// paths.model = "/products/chair-01.glb"
// paths.image = "/products/chair-01.webp"
// model.isLoading, model.progress, model.error
// image.isLoading, image.progress, image.error
```

**Features:**
- Progressive loading with percentage tracking
- Asset existence verification
- Error handling with detailed messages
- Support for .glb, .gltf, .webp, .jpg, .png formats

### 2. Admin Dashboard - The "Data Engine"

#### CSV Synchronizer
**Location:** `/src/features/admin/components/CsvSynchronizer.tsx`

**Features:**
- ✅ Drag-and-drop file upload (react-dropzone)
- ✅ Real-time CSV parsing (PapaParse)
- ✅ Zod schema validation
- ✅ Row-by-row error reporting
- ✅ Template download
- ✅ Bulk sync to server

**Usage:**
```tsx
<CsvSynchronizer
  type="products"
  onDataParsed={(data) => console.log(data)}
  onSync={async (data) => await syncToServer(data)}
/>
```

#### Interactive JSON Tree
**Location:** `/src/features/admin/components/InteractiveJsonTree.tsx`

**Features:**
- ✅ Recursive tree visualization
- ✅ Expand/Collapse categories
- ✅ Edit side panel
- ✅ Asset existence verification (red icons for missing files)
- ✅ Real-time validation
- ✅ CRUD operations

**Asset Status Indicators:**
- 🟢 Green icon: Asset exists
- 🔴 Red icon: Asset missing
- Automatic verification on mount

#### Draft/Publish System
**Location:** `/contexts/draft-context.tsx`

**Features:**
- ✅ Draft state management
- ✅ Preview changes before publish
- ✅ Discard unpublished changes
- ✅ Track added, modified, deleted items

**Usage:**
```tsx
const { draft, publish, discardChanges, previewChanges } = useDraft();

// Make changes to draft
draft.updateProduct(id, { name: 'New Name' });

// Preview what will change
const changes = previewChanges();
// { added: {...}, modified: {...}, deleted: {...} }

// Publish to production
await publish();

// Or discard
discardChanges();
```

### 3. Product Showcase - The "Frontend"

#### Product Grid
**Features:**
- Responsive grid layout
- Hover effects with animations
- Lazy loading images
- SEO-optimized

#### Enhanced 3D Viewer
**Planned Features:**
- ✨ Auto-Stage: Automatic centering and scaling
- ✨ Progressive Loading: Percentage-based loader
- ✨ HDRI Environment: Realistic lighting
- ✨ Camera Controls: Orbit, zoom, pan
- ✨ Performance Optimization: Dynamic imports

### 4. Technical Implementation

#### Styling System
- **Tailwind CSS** with dark/light mode support
- **Shadcn/UI** components
- **Gradient accents** for visual hierarchy
- **Responsive** design patterns

#### Performance Optimization
```tsx
// Dynamic imports for 3D components
const ProductViewer = dynamic(
  () => import('@/src/features/3d-viewer/components/ProductViewer'),
  { ssr: false, loading: () => <Loader /> }
);
```

#### Validation
All data structures use **Zod schemas**:
```typescript
const ProductCsvSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number().optional(),
  // ...
});
```

## 📁 File Structure

```
/
├── hooks/
│   └── use-asset-loader.ts          # Centralized asset management
├── contexts/
│   ├── cart-context.tsx             # Shopping cart state
│   └── draft-context.tsx            # Draft/publish system
├── src/
│   ├── types/
│   │   └── product.types.ts         # TypeScript + Zod schemas
│   └── features/
│       ├── admin/
│       │   └── components/
│       │       ├── CsvSynchronizer.tsx
│       │       ├── InteractiveJsonTree.tsx
│       │       └── ... (other admin components)
│       ├── products/
│       │   ├── components/
│       │   │   └── ProductGrid.tsx
│       │   └── hooks/
│       │       └── useProductQueries.ts
│       └── 3d-viewer/
│           └── components/
│               └── ProductViewer.tsx
├── app/
│   ├── products/
│   │   └── [category]/
│   │       └── [slug]/
│   │           └── page.tsx
│   └── admin/
│       ├── login/
│       │   └── page.tsx
│       └── data-management/
│           └── page.tsx
└── public/
    ├── products/                     # Strict ID-based assets
    │   ├── {id}.glb
    │   └── {id}.webp
    └── models/                       # Legacy models
```

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install react-dropzone --legacy-peer-deps
```

### 2. Setup Asset Directory
```bash
mkdir -p public/products
# Add products with strict naming: {id}.glb and {id}.webp
```

### 3. Configure Products
Edit `data/products.json`:
```json
[
  {
    "id": "product-001",
    "name": "Product Name",
    "categoryId": "cat-id",
    "slug": "product-name",
    ...
  }
]
```

### 4. Run Development Server
```bash
npm run dev
```

### 5. Access Admin Dashboard
- Navigate to `/admin`
- Login (dev mode accepts any credentials)
- Go to Data Management

## 🔧 Key Features

### CSV Import
1. Download template
2. Fill with data
3. Drag & drop to upload
4. Auto-validation
5. Click "Sync" to import

### Tree Editor
1. Browse hierarchical structure
2. Click product/category to edit
3. View asset status (green = exists, red = missing)
4. Make changes in side panel
5. Save individually or bulk publish

### Asset Management
```typescript
// Check if assets exist
const { paths, verifyAssets } = useAssetLoader('product-id');
await verifyAssets();

// Load with progress
const { loadAllAssets, overallProgress } = useAssetLoader('product-id');
await loadAllAssets();
console.log(`Loaded: ${overallProgress}%`);
```

## 📝 Component API

### useAssetLoader Hook
```typescript
useAssetLoader(productId: string, options?: {
  baseDir?: string;          // Default: '/products'
  autoLoad?: boolean;        // Default: false
  imageFormat?: 'webp' | 'jpg' | 'png';  // Default: 'webp'
  modelFormat?: 'glb' | 'gltf';          // Default: 'glb'
})

Returns:
{
  paths: { model, image, exists: { model, image } },
  model: { isLoading, isLoaded, error, progress },
  image: { isLoading, isLoaded, error, progress },
  isLoading, isAllLoaded, hasErrors, overallProgress,
  loadModel(), loadImage(), loadAllAssets(), verifyAssets()
}
```

### CsvSynchronizer Component
```typescript
<CsvSynchronizer
  type="products" | "categories"
  onDataParsed={(data) => void}
  onSync={async (data) => Promise<void>}
/>
```

### InteractiveJsonTree Component
```typescript
<InteractiveJsonTree
  products={Product[]}
  categories={Category[]}
  onUpdate={async (type, id, data) => Promise<void>}
  onDelete={async (type, id) => Promise<void>}
  isDraftMode={boolean}
/>
```

## 🎨 Design System

### Color Coding
- **Blue**: Products
- **Green**: Categories
- **Purple**: Tree/JSON views
- **Orange**: Settings
- **Red**: Errors/missing assets

### Components
- Large headers: `text-3xl font-bold tracking-tight`
- Buttons: `size="lg"` with colored backgrounds
- Cards: `shadow-sm hover:shadow-md transition-shadow`
- Gradients: `from-{color}-50 to-{color2}-50`
- Borders: `border-l-4 border-l-{color}-500` for accents

## 🔐 Authentication

**Current:** Development mode (any credentials accepted)
**Production:** Implement NextAuth.js or similar

## 📊 Data Flow

```
CSV Upload → Validation → Draft State → Preview → Publish → JSON Files
                    ↓
              Products/Categories
                    ↓
              Asset Verification
                    ↓
              Frontend Display
```

## ⚡ Performance Tips

1. **Dynamic Imports** for 3D components
2. **Image Optimization** with Next.js Image
3. **Asset Preloading** on hover
4. **Code Splitting** by route
5. **Lazy Loading** for large lists

## 🐛 Troubleshooting

### Assets Not Loading
- Verify strict ID mapping
- Check file exists in `/public/products/`
- Inspect network tab for 404s
- Use asset existence verification

### Validation Errors
- Download CSV template
- Check Zod schema requirements
- Review error messages (row/field specific)

### Performance Issues
- Enable dynamic imports
- Reduce 3D model complexity
- Optimize images (WebP, proper sizing)

## 🚢 Deployment

1. Build project: `npm run build`
2. Set environment variables
3. Configure production authentication
4. Deploy to Vercel/your platform
5. Verify asset paths are correct

## 📚 Additional Resources

- [Next.js 15 Documentation](https://nextjs.org/docs)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- [Zod Validation](https://zod.dev)
- [Shadcn/UI Components](https://ui.shadcn.com)

---

**Last Updated:** January 24, 2026
**Version:** 2.0.0 (Architecture-First)
