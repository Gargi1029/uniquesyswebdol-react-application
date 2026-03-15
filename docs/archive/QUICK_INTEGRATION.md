# 🔗 Quick Integration Guide

## Integrating the New Features into Your Existing Site

### 1. Update Your Products Page

Replace your existing products page with the new showcase:

**File: `app/products/page.tsx`**

```tsx
import ProductShowcasePage from '@/src/features/products/pages/ProductShowcase';

export default function ProductsPage() {
  return <ProductShowcasePage />;
}
```

---

### 2. Create Product Detail Route

**File: `app/products/[id]/page.tsx`**

```tsx
import ProductDetailPage from '@/src/features/products/pages/ProductDetail';

export default ProductDetailPage;
```

---

### 3. Add Admin Link to Your Dashboard

Update your admin navigation to include the new data management page:

**File: `app/admin/page.tsx` or your admin layout**

```tsx
import Link from 'next/link';

<Link href="/admin/data-management">
  📊 Data Management
</Link>
```

---

### 4. Test the Flow

#### A. Test CSV Import
1. Navigate to: `http://localhost:3000/admin/data-management`
2. Download a CSV template
3. Fill in sample data
4. Upload and validate

#### B. Test 3D Viewer
1. Add a GLB file to `public/models/` (e.g., `test-product.glb`)
2. In your CSV, set `modelPath` to `/models/test-product.glb`
3. View product detail page
4. See 3D model render

#### C. Test Preloading
1. Go to product showcase
2. Hover over a product card (with 3D model)
3. Click to view details
4. Model should load **instantly**

---

## 🔧 Optional Customizations

### Change Product Grid Layout

**File: `src/features/products/pages/ProductShowcase.tsx`**

Change grid columns:
```tsx
// Current: 1-4 columns responsive
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

// Make it 2-5 columns:
<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
```

---

### Customize 3D Viewer Settings

**File: `src/features/products/pages/ProductDetail.tsx`**

Adjust viewer props:
```tsx
<ProductViewer
  modelPath={product.modelPath}
  autoRotate={false}              // Disable auto-rotate
  enableZoom={true}
  backgroundColor="#ffffff"        // White background
  scale={1.5}                     // Larger model
  cameraPosition={[0, 2, 8]}      // Different angle
/>
```

---

### Change Query Cache Duration

**File: `src/providers/ReactQueryProvider.tsx`**

```tsx
staleTime: 60 * 1000,  // Current: 1 minute

// Make it 5 minutes:
staleTime: 5 * 60 * 1000,

// Make it never stale:
staleTime: Infinity,
```

---

## 🎨 Styling Customizations

### Product Card Hover Effect

**File: `src/features/products/pages/ProductShowcase.tsx`**

```tsx
// Current hover: shadow + scale
className="group hover:shadow-lg transition-all"

// Add more effects:
className="group hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
```

---

### Tree Manager Colors

**File: `src/features/admin/components/JsonTreeManager.tsx`**

```tsx
// Change category icon color
<FolderOpen className="h-4 w-4 text-blue-600" />
// To:
<FolderOpen className="h-4 w-4 text-purple-600" />
```

---

## 📝 Adding Custom Fields

### Add Custom Product Field

**1. Update Type:**
```typescript
// src/types/product.types.ts
export interface Product {
  // ... existing fields
  customField?: string;  // Add this
}
```

**2. Update Zod Schema:**
```typescript
export const ProductCsvSchema = z.object({
  // ... existing fields
  customField: z.string().optional(),  // Add this
});
```

**3. Update CSV Template:**
```typescript
// src/features/admin/components/CsvUploader.tsx
const templates = {
  products: `id,name,slug,...,customField\n...`
}
```

**4. Display in UI:**
```tsx
// src/features/products/pages/ProductDetail.tsx
{product.customField && (
  <div>
    <h3>Custom Field</h3>
    <p>{product.customField}</p>
  </div>
)}
```

---

## 🔌 Connecting to Existing Cart

### Update Product Card

**File: `src/features/products/pages/ProductShowcase.tsx`**

```tsx
import { useCart } from '@/contexts/cart-context';

function ProductCard({ product }: { product: any }) {
  const { addItem } = useCart();
  
  return (
    <Card>
      {/* ... existing code */}
      <Button onClick={() => addItem(product)}>
        Add to Cart
      </Button>
    </Card>
  );
}
```

---

## 🌐 API Integration Examples

### Fetch from External API

**File: `src/features/products/hooks/useProductQueries.ts`**

Replace file reading with API calls:

```typescript
async function fetchProducts(): Promise<Product[]> {
  // Instead of: await fetch('/api/products')
  const response = await fetch('https://your-api.com/products', {
    headers: {
      'Authorization': `Bearer ${process.env.API_KEY}`
    }
  });
  return response.json();
}
```

---

## 🔐 Production Auth Setup

### Replace Middleware with NextAuth

**Install:**
```bash
npm install next-auth
```

**Create: `app/api/auth/[...nextauth]/route.ts`**
```typescript
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions = {
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        // Your auth logic
        return user;
      }
    })
  ],
  pages: {
    signIn: '/admin/login',
  }
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

**Update: `middleware.ts`**
```typescript
import { withAuth } from 'next-auth/middleware';

export default withAuth({
  callbacks: {
    authorized: ({ token }) => token?.role === "admin",
  },
});

export const config = {
  matcher: ['/admin/:path*'],
};
```

---

## 📦 Deploy Checklist

### Pre-Deployment
- [ ] Run `npm run generate:manifest`
- [ ] Test CSV import/export
- [ ] Verify all 3D models load
- [ ] Check mobile responsiveness
- [ ] Test admin authentication
- [ ] Optimize images (WebP)
- [ ] Compress GLB models

### Environment Variables
Create `.env.local`:
```env
# Admin
ADMIN_PASSWORD=your-secure-password
JWT_SECRET=your-jwt-secret

# API (if using external)
API_URL=https://your-api.com
API_KEY=your-api-key
```

### Vercel Deployment
```bash
npm run build
# If successful:
vercel --prod
```

---

## 🐛 Common Issues & Fixes

### Issue: 3D Model Not Loading

**Fix 1: Check File Path**
```typescript
// Make sure path starts with /
modelPath: "/models/product.glb"  // ✅ Correct
modelPath: "models/product.glb"   // ❌ Wrong
```

**Fix 2: Verify File Format**
```bash
# Only .glb and .gltf supported
# Convert other formats:
npx gltf-pipeline -i model.obj -o model.glb
```

---

### Issue: CSV Import Shows No Errors But Nothing Imports

**Fix: Check API Route**
```bash
# Check if API route is accessible:
curl http://localhost:3000/api/admin/products/import
```

**Check permissions:**
```bash
chmod 755 data/
chmod 644 data/products.json
```

---

### Issue: TypeScript Errors After Adding Files

**Fix: Restart TypeScript Server**
- VS Code: `Cmd/Ctrl + Shift + P` → "TypeScript: Restart TS Server"
- Or restart your IDE

**Update tsconfig paths:**
```json
{
  "paths": {
    "@/*": ["./*"],
    "@/src/*": ["./src/*"]
  }
}
```

---

## 📞 Need Help?

### Debug Mode

Add to `.env.local`:
```env
NEXT_PUBLIC_DEBUG=true
```

Then in your code:
```typescript
if (process.env.NEXT_PUBLIC_DEBUG) {
  console.log('Debug:', { product, assets });
}
```

---

## 🎯 Next Features to Build

1. **Product Search with Algolia**
   - Install: `npm install algoliasearch`
   - Index products on upload
   - Add instant search UI

2. **Image Upload Instead of CSV**
   - Use: `react-dropzone`
   - Upload to S3/Cloudinary
   - Auto-generate thumbnail

3. **AR View (Mobile)**
   - Use: `@react-three/xr`
   - Add AR button for mobile users
   - View products in real space

4. **Product Comparison**
   - Side-by-side 3D models
   - Spec comparison table
   - Add to compare list

---

## ✅ Integration Checklist

- [ ] Products page uses new showcase
- [ ] Product detail route created
- [ ] Admin data management linked
- [ ] CSV import tested
- [ ] 3D models loading
- [ ] Preloading working
- [ ] Cart integration (if needed)
- [ ] Authentication working
- [ ] Mobile tested
- [ ] Production build successful

---

**You're all set! 🚀**

If you encounter any issues, check:
1. `IMPLEMENTATION_SUMMARY.md` - Overview
2. `IMPLEMENTATION_GUIDE.md` - Detailed docs
3. This file - Integration help
