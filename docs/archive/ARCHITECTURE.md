# 🏗️ System Architecture - Visual Guide

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER BROWSER                                 │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Product    │  │   Product    │  │    Admin     │          │
│  │   Showcase   │  │    Detail    │  │  Dashboard   │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                  │                  │                  │
│         └──────────────────┼──────────────────┘                  │
│                            │                                     │
└────────────────────────────┼─────────────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────────────┐
│                    REACT QUERY LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │   useProducts() | useCategories() | useManifest()       │   │
│  │   Caching • Refetching • Mutations • Optimistic Updates │   │
│  └──────────────┬──────────────────────────────┬────────────┘   │
└─────────────────┼──────────────────────────────┼──────────────────┘
                  │                              │
┌─────────────────▼──────────────────────────────▼──────────────────┐
│                      API ROUTES (Next.js)                         │
├───────────────────────────────────────────────────────────────────┤
│  /api/products          │  /api/categories     │  /api/manifest   │
│  /api/admin/products    │  /api/admin/cats     │                  │
│  /api/admin/.../import  │                      │                  │
└───────────────┬─────────────────────────────────┬─────────────────┘
                │                                 │
┌───────────────▼─────────────────────────────────▼─────────────────┐
│                    FILE SYSTEM / DATABASE                         │
├───────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   data/      │  │   public/    │  │  Asset       │           │
│  │  products.json│  │  images/     │  │  Scanner     │           │
│  │  categories   │  │  models/     │  │  Utility     │           │
│  │  manifest.json│  │              │  │              │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└───────────────────────────────────────────────────────────────────┘
```

---

## Data Flow: CSV Import

```
┌──────────────────────────────────────────────────────────────────┐
│  1. USER UPLOADS CSV                                             │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  id,name,price,images...                               │     │
│  │  prod-001,Product Name,999.99,/img/1.jpg|/img/2.jpg   │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│  2. PAPAPARSE READS CSV                                          │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  Converts to JSON array of objects                     │     │
│  │  [{ id: 'prod-001', name: 'Product Name', ... }]      │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│  3. ZOD VALIDATES EACH ROW                                       │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  ProductCsvSchema.parse(row)                           │     │
│  │  ✅ Valid: price > 0                                   │     │
│  │  ✅ Valid: id exists                                   │     │
│  │  ❌ Error: missing description                         │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│  4. TRANSFORM DATA                                               │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  "feat1|feat2|feat3" → ["feat1", "feat2", "feat3"]   │     │
│  │  Add timestamps, metadata                             │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│  5. API ROUTE SAVES TO FILE                                      │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  POST /api/admin/products/import                       │     │
│  │  fs.writeFileSync('data/products.json', ...)          │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│  6. REGENERATE MANIFEST                                          │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  Scan public/images and public/models                  │     │
│  │  Match by ID/slug                                      │     │
│  │  Generate data/manifest.json                           │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│  7. REACT QUERY INVALIDATES CACHE                                │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  queryClient.invalidateQueries(['products'])           │     │
│  │  UI automatically refetches and updates                │     │
│  └──────────────────────────────────────────────────────────┘   │
└───────────────────────────────────────────────────────────────────┘
```

---

## Component Tree

```
RootLayout (app/layout.tsx)
├── ReactQueryProvider
│   └── CartProvider
│       └── Page Content
│
├── ProductShowcase Page
│   ├── Search & Filter Bar
│   ├── Product Grid
│   │   └── ProductCard (multiple)
│   │       ├── Image with hover preload
│   │       ├── 3D Badge (if model exists)
│   │       ├── Price & Tags
│   │       └── Add to Cart Button
│   └── Empty State
│
├── ProductDetail Page
│   ├── Tabs: 3D Model | Images
│   │   ├── ProductViewer (3D)
│   │   │   ├── Canvas (React Three Fiber)
│   │   │   │   ├── Lights
│   │   │   │   ├── Environment
│   │   │   │   ├── Model (Suspense)
│   │   │   │   └── OrbitControls
│   │   │   └── Loading Progress
│   │   └── Image Gallery
│   │       ├── Main Image
│   │       └── Thumbnails
│   ├── Product Info
│   │   ├── Title & Category
│   │   ├── Price & Discount
│   │   ├── Description
│   │   ├── Features List
│   │   └── Specifications Table
│   └── Action Buttons
│
└── Admin Data Management Page
    ├── Stats Cards
    │   ├── Total Products
    │   ├── Total Categories
    │   └── Products with 3D
    ├── Tabs: CSV Import | Tree Manager
    │   ├── CsvUploader (Products)
    │   │   ├── Template Download
    │   │   ├── File Input
    │   │   ├── Upload Button
    │   │   └── Validation Results
    │   ├── CsvUploader (Categories)
    │   └── JsonTreeManager
    │       ├── Tree View
    │       │   └── TreeNode (recursive)
    │       │       ├── Category Icon
    │       │       ├── Product Icon
    │       │       ├── Edit Button
    │       │       └── Delete Button
    │       ├── JSON View
    │       └── Edit Dialog
    │           ├── Product Form
    │           └── Category Form
    └── Regenerate Manifest Button
```

---

## 3D Model Loading Flow

```
┌──────────────────────────────────────────────────────────────────┐
│  STEP 1: USER HOVERS OVER PRODUCT CARD                           │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  onMouseEnter={preloadProps.onMouseEnter}              │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│  STEP 2: TRIGGER PRELOAD                                         │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  useGLTF.preload('/models/product.glb')                │     │
│  │  Three.js starts downloading in background             │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│  STEP 3: USER CLICKS TO VIEW DETAILS                             │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  Navigate to /products/[id]                            │     │
│  │  Model already in cache! ⚡                            │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│  STEP 4: RENDER 3D VIEWER                                        │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  <Canvas>                                              │     │
│  │    <Suspense fallback={<Loader />}>                   │     │
│  │      <Model modelPath="/models/product.glb" />        │     │
│  │    </Suspense>                                         │     │
│  │  </Canvas>                                             │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│  STEP 5: MODEL RENDERS INSTANTLY                                 │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  useGLTF() retrieves from cache                        │     │
│  │  No loading spinner needed!                            │     │
│  │  Smooth user experience ✨                             │     │
│  └──────────────────────────────────────────────────────────┘   │
└───────────────────────────────────────────────────────────────────┘
```

---

## React Query Cache Strategy

```
┌───────────────────────────────────────────────────────────────────┐
│                    QUERY CACHE                                    │
├───────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ['products'] ───────────────► staleTime: 60s                   │
│  │                              refetchOnMount: false             │
│  │                              refetchOnWindowFocus: false       │
│  │                                                                │
│  ├─► Data: Product[]                                             │
│  ├─► Status: 'success' | 'loading' | 'error'                    │
│  ├─► isFetching: boolean                                         │
│  └─► Updated: timestamp                                          │
│                                                                   │
│  ['products', 'prod-001'] ──► staleTime: 60s                    │
│  │                                                                │
│  └─► Data: Product                                               │
│                                                                   │
│  ['categories'] ─────────────► staleTime: 60s                   │
│  │                                                                │
│  └─► Data: Category[]                                            │
│                                                                   │
│  ['manifest'] ────────────────► staleTime: 60s                   │
│  │                                                                │
│  └─► Data: ProductManifest                                       │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘

ON MUTATION (Update/Delete):
├─► Optimistic Update (instant UI change)
├─► Send API request
├─► On Success:
│   ├─► Invalidate related queries
│   └─► Refetch in background
└─► On Error:
    └─► Rollback optimistic update
```

---

## File Organization Strategy

```
src/
│
├── features/                    # Feature-based modules
│   │
│   ├── 3d-viewer/              # 3D visualization
│   │   └── components/
│   │       └── ProductViewer.tsx
│   │           ├─► Canvas setup
│   │           ├─► Lighting
│   │           ├─► Model component
│   │           ├─► Controls
│   │           └─► Preload hook
│   │
│   ├── admin/                  # Admin features
│   │   └── components/
│   │       ├── CsvUploader.tsx
│   │       │   ├─► File upload
│   │       │   ├─► Parsing
│   │       │   ├─► Validation
│   │       │   └─► Error display
│   │       │
│   │       └── JsonTreeManager.tsx
│   │           ├─► Tree builder
│   │           ├─► TreeNode component
│   │           ├─► Edit dialog
│   │           └─► JSON viewer
│   │
│   └── products/               # Product features
│       ├── hooks/
│       │   └── useProductQueries.ts
│       │       ├─► useProducts
│       │       ├─► useProduct
│       │       ├─► useCategories
│       │       ├─► useUpdateProduct
│       │       └─► useDeleteProduct
│       │
│       └── pages/
│           ├── ProductShowcase.tsx
│           │   ├─► Grid layout
│           │   ├─► Search/filter
│           │   ├─► ProductCard
│           │   └─► Preload integration
│           │
│           └── ProductDetail.tsx
│               ├─► 3D/Image tabs
│               ├─► Product info
│               └─► Actions
│
├── lib/                        # Utilities
│   └── asset-scanner.ts
│       ├─► scanDirectory()
│       ├─► matchProductAssets()
│       ├─► generateManifest()
│       └─► saveManifest()
│
├── providers/                  # Context providers
│   └── ReactQueryProvider.tsx
│       └─► QueryClient config
│
└── types/                      # TypeScript
    └── product.types.ts
        ├─► Interfaces
        ├─► Zod schemas
        └─► Type inference
```

---

## Security Architecture

```
┌───────────────────────────────────────────────────────────────────┐
│                        REQUEST FLOW                               │
└───────────────────────────────────────────────────────────────────┘

Request to /admin/data-management
        │
        ▼
┌───────────────────────────────────────────────────────────────────┐
│  MIDDLEWARE (middleware.ts)                                       │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │  1. Check if route starts with /admin                   │     │
│  │  2. Check for admin-session cookie                      │     │
│  │  3. Validate session token                              │     │
│  │  4. If invalid → redirect to /admin/login              │     │
│  │  5. If valid → proceed to route                         │     │
│  └─────────────────────────────────────────────────────────┘     │
└───────────────────┬───────────────────────────────────────────────┘
                    │
                    ├─► ✅ AUTHENTICATED
                    │       │
                    │       ▼
                    │   Render admin page
                    │
                    └─► ❌ NOT AUTHENTICATED
                            │
                            ▼
                        Redirect to login
                        with ?from=/admin/...

┌───────────────────────────────────────────────────────────────────┐
│  PRODUCTION UPGRADE PATH                                          │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │  Replace with:                                          │     │
│  │  • NextAuth.js (JWT tokens)                            │     │
│  │  • Clerk (managed auth)                                │     │
│  │  • Auth0 (enterprise)                                  │     │
│  │  • Custom JWT with database                            │     │
│  └─────────────────────────────────────────────────────────┘     │
└───────────────────────────────────────────────────────────────────┘
```

---

## Performance Optimization Strategy

```
┌───────────────────────────────────────────────────────────────────┐
│  OPTIMIZATION LAYER 1: NEXT.JS                                    │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │  • Automatic code splitting                             │     │
│  │  • Image optimization (next/image)                      │     │
│  │  • Static generation where possible                     │     │
│  │  • Turbopack for fast builds                           │     │
│  └─────────────────────────────────────────────────────────┘     │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│  OPTIMIZATION LAYER 2: REACT QUERY                                │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │  • 60s stale time (reduce API calls)                   │     │
│  │  • Automatic background refetching                      │     │
│  │  • Optimistic updates                                   │     │
│  │  • Query deduplication                                  │     │
│  └─────────────────────────────────────────────────────────┘     │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│  OPTIMIZATION LAYER 3: 3D MODELS                                  │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │  • Hover preloading (instant click response)            │     │
│  │  • Suspense boundaries (non-blocking)                   │     │
│  │  • Three.js caching                                     │     │
│  │  • Progressive loading indicator                        │     │
│  └─────────────────────────────────────────────────────────┘     │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│  OPTIMIZATION LAYER 4: ASSETS                                     │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │  • WebP images (smaller size)                          │     │
│  │  • Compressed GLB files (<5MB)                         │     │
│  │  • Lazy loading below fold                             │     │
│  │  • CDN delivery (when deployed)                        │     │
│  └─────────────────────────────────────────────────────────┘     │
└───────────────────────────────────────────────────────────────────┘

RESULT: Fast page loads, instant interactions, smooth experience
```

---

## This Architecture Enables

✅ **Scalability**
- Add 1000s of products without performance loss
- Feature modules are independent
- Easy to add new features

✅ **Maintainability**
- Clear separation of concerns
- TypeScript catches errors early
- Easy to find and fix bugs

✅ **Developer Experience**
- Fast hot reload with Turbopack
- Type safety everywhere
- Great documentation

✅ **User Experience**
- Instant page loads
- Smooth 3D interactions
- No loading spinners (preload!)

✅ **Admin Experience**
- Easy CSV imports
- Visual tree editing
- Instant feedback

---

**This is production-grade architecture!** 🚀
