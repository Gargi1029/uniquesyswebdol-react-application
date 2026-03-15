# 🚀 Elite Product Showcase Website

A high-performance, scalable Next.js 15 product showcase website with 3D model viewer, CSV import system, and feature-based architecture.

## 🎯 Key Features

### ✨ Core Features
- **3D Product Viewer** - Interactive GLB model viewer using React Three Fiber
- **CSV Data Import** - Zod-validated CSV upload with real-time validation
- **JSON Tree Manager** - Visual hierarchy editor for products and categories
- **Asset Auto-Scanner** - Automatic detection and matching of images/models
- **Model Preloading** - Hover-triggered GLB preloading for instant viewing
- **Feature-Based Architecture** - Clean `/src/features` structure
- **React Query Integration** - Optimized data fetching and caching
- **TypeScript Strict Mode** - Full type safety with Zod schemas

## 📁 Project Structure

```
uniquebroadbandsystemswebsite/
├── src/
│   ├── features/           # Feature-based modules
│   │   ├── 3d-viewer/
│   │   │   └── components/
│   │   │       └── ProductViewer.tsx
│   │   ├── admin/
│   │   │   └── components/
│   │   │       ├── CsvUploader.tsx
│   │   │       └── JsonTreeManager.tsx
│   │   └── products/
│   │       ├── hooks/
│   │       │   └── useProductQueries.ts
│   │       └── pages/
│   │           ├── ProductShowcase.tsx
│   │           └── ProductDetail.tsx
│   ├── lib/
│   │   └── asset-scanner.ts    # Asset scanning utility
│   ├── providers/
│   │   └── ReactQueryProvider.tsx
│   └── types/
│       └── product.types.ts    # TypeScript interfaces & Zod schemas
├── app/
│   ├── api/
│   │   ├── admin/
│   │   │   ├── products/import/route.ts
│   │   │   └── categories/import/route.ts
│   │   └── manifest/route.ts
│   └── admin/
│       └── data-management/page.tsx
├── scripts/
│   └── generate-manifest.mjs   # CLI manifest generator
├── data/
│   ├── products.json
│   ├── categories.json
│   └── manifest.json           # Auto-generated asset manifest
└── public/
    ├── images/                 # Product images
    └── models/                 # GLB/GLTF 3D models
```

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS + Shadcn/UI
- **3D Rendering:** @react-three/fiber + @react-three/drei
- **Data Fetching:** TanStack Query (React Query)
- **Validation:** Zod schemas
- **CSV Parsing:** PapaParse
- **JSON Viewer:** @textea/json-viewer

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Data Files

Create initial data files in the `data/` directory:

**data/products.json:**
```json
[]
```

**data/categories.json:**
```json
[]
```

### 3. Add Assets

Place your assets in the `public/` directory:

```
public/
├── images/
│   ├── product-001-1.jpg
│   ├── product-001-2.jpg
│   └── ...
└── models/
    ├── product-001.glb
    └── ...
```

**Asset Naming Convention:**
- Images: `{product-id}-{number}.{ext}` or `{product-slug}-{number}.{ext}`
- Models: `{product-id}.glb` or `{product-slug}.glb`

### 4. Generate Manifest

```bash
npm run generate:manifest
```

This scans `public/` for assets and creates `data/manifest.json`.

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📊 CSV Import System

### How to Import Products

1. **Navigate to Admin Panel**
   ```
   http://localhost:3000/admin/data-management
   ```

2. **Download CSV Template**
   - Click "Download CSV Template" button
   - Provides correct column structure

3. **Fill in Data**
   
   **Product CSV Columns:**
   ```
   id, name, slug, category, subcategory, price, originalPrice, 
   description, features, images, thumbnail, modelPath, inStock, 
   stockQuantity, tags
   ```

   **Example Row:**
   ```csv
   prod-001,Sample Product,sample-product,electronics,phones,999.99,1299.99,
   "A great product description","Feature 1|Feature 2|Feature 3",
   "/images/prod-001-1.jpg|/images/prod-001-2.jpg",/images/prod-001-thumb.jpg,
   /models/prod-001.glb,true,50,"new|featured|bestseller"
   ```

   **Important Notes:**
   - Use `|` (pipe) to separate array values (features, images, tags)
   - Wrap text with commas in quotes
   - Boolean values: `true` or `false`

4. **Upload & Validate**
   - Select your CSV file
   - Click "Upload & Validate"
   - Zod will validate all fields
   - Detailed errors shown if validation fails

5. **Regenerate Manifest**
   - After successful import, click "Regenerate Manifest"
   - Automatically matches assets with products
   - Updates 3D model paths

### Category CSV Format

```csv
id,name,slug,description,icon,parentId,order,visible
cat-001,Electronics,electronics,"Electronic devices",Zap,null,1,true
cat-002,Phones,phones,"Mobile devices",Smartphone,cat-001,2,true
```

## 🎨 Using the 3D Product Viewer

### Basic Usage

```tsx
import ProductViewer from '@/src/features/3d-viewer/components/ProductViewer';

<ProductViewer
  modelPath="/models/product-001.glb"
  autoRotate={true}
  enableZoom={true}
  showControls={true}
  className="h-[500px]"
/>
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `modelPath` | `string` | - | Path to GLB/GLTF file |
| `autoRotate` | `boolean` | `true` | Auto-rotate the model |
| `enableZoom` | `boolean` | `true` | Enable scroll zoom |
| `showControls` | `boolean` | `true` | Show control instructions |
| `backgroundColor` | `string` | `#f5f5f5` | Canvas background |
| `scale` | `number` | `1` | Model scale multiplier |
| `cameraPosition` | `[x,y,z]` | `[0,0,5]` | Initial camera position |

### Preloading Models

```tsx
import { useModelPreload } from '@/src/features/3d-viewer/components/ProductViewer';

function ProductCard({ product }) {
  const preloadProps = useModelPreload(product.modelPath);
  
  return (
    <div {...preloadProps}>
      {/* Preloads on hover */}
      <Link href={`/products/${product.id}`}>
        {product.name}
      </Link>
    </div>
  );
}
```

## 🔍 Using React Query Hooks

```tsx
import { 
  useProducts, 
  useProduct, 
  useCategories,
  useProductsByCategory,
  useUpdateProduct 
} from '@/src/features/products/hooks/useProductQueries';

// Fetch all products
const { data: products, isLoading } = useProducts();

// Fetch single product
const { data: product } = useProduct('product-id');

// Filter by category
const { data: categoryProducts } = useProductsByCategory('electronics');

// Update product
const updateProduct = useUpdateProduct();
await updateProduct.mutateAsync(updatedProduct);
```

## 🌳 JSON Tree Manager

The Tree Manager provides a visual interface to edit products and categories:

```tsx
import JsonTreeManager from '@/src/features/admin/components/JsonTreeManager';

<JsonTreeManager
  products={products}
  categories={categories}
  onUpdate={(type, id, data) => {
    // Handle update
  }}
  onDelete={(type, id) => {
    // Handle delete
  }}
/>
```

**Features:**
- ✅ Hierarchical category tree with products
- ✅ Expandable/collapsible nodes
- ✅ Inline editing
- ✅ Switch between Tree and JSON views
- ✅ Visual icons for categories and products

## 🔐 Admin Authentication

The `/admin` routes are protected by middleware.

**Current Implementation:**
- Basic session cookie authentication
- Session validation on all admin routes

**For Production:**
Replace `middleware.ts` with proper authentication:
- NextAuth.js
- Clerk
- Auth0
- Custom JWT implementation

## 📦 Building for Production

```bash
# Generate manifest
npm run generate:manifest

# Build
npm run build

# Start production server
npm start
```

The `prebuild` script automatically generates the manifest before building.

## 🎯 Best Practices

### Asset Management
1. **Consistent Naming:** Use kebab-case for IDs and slugs
2. **Image Optimization:** Use WebP format when possible
3. **Model Size:** Keep GLB files under 5MB for best performance
4. **Compression:** Use glTF-Pipeline to compress models

### Performance
1. **Image Optimization:** Next.js automatically optimizes with `next/image`
2. **Model Preloading:** Hover preloading reduces perceived load time
3. **React Query Caching:** 1-minute stale time reduces API calls
4. **Suspense Boundaries:** Prevent UI freezing during model loads

### Type Safety
1. **Zod Schemas:** Define validation rules in `product.types.ts`
2. **Type Inference:** Use `z.infer<typeof Schema>` for types
3. **Strict Mode:** All TypeScript strict checks enabled

## 🐛 Troubleshooting

### Models Not Loading
- Check model path matches file location
- Ensure GLB file is valid (test in https://gltf-viewer.donmccurdy.com/)
- Check browser console for three.js errors
- Verify file is in `public/models/` directory

### CSV Import Failing
- Check CSV encoding (UTF-8)
- Verify column headers match exactly
- Use pipe `|` for arrays, not commas
- Check Zod error messages for field issues

### Assets Not Matching
- Run `npm run generate:manifest` after adding assets
- Verify naming convention: `{id}-{number}.ext`
- Check `data/manifest.json` for matched assets
- Ensure IDs/slugs match between CSV and filenames

## 📚 API Routes

### Products API
- `GET /api/products` - List all products
- `GET /api/products/[id]` - Get single product
- `PUT /api/products/[id]` - Update product
- `DELETE /api/products/[id]` - Delete product
- `POST /api/admin/products/import` - Import from CSV

### Categories API
- `GET /api/categories` - List all categories
- `POST /api/admin/categories/import` - Import from CSV

### Manifest API
- `GET /api/manifest` - Get current manifest
- `POST /api/manifest` - Regenerate manifest

## 🎓 Learning Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Three Fiber Docs](https://docs.pmnd.rs/react-three-fiber)
- [TanStack Query Guide](https://tanstack.com/query/latest)
- [Zod Documentation](https://zod.dev)

## 📝 License

MIT

---

**Built with ❤️ using Next.js 15 + React Three Fiber + TanStack Query**
